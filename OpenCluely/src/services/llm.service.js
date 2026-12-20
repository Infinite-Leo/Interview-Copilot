'use strict';

const logger = require('../core/logger').createServiceLogger('LLM');
const { promptLoader } = require('../../prompt-loader');
const { buildInterviewInstructions, isLikelyInterviewQuestion } = require('./interview-context');

class LLMService {
  constructor() {
    this.account = null;
    this.model = null;
    this.isInitialized = false;
    this.requestCount = 0;
    this.errorCount = 0;
    this.activeRequests = new Map();
    this.interviewPreferences = { interviewMode: 'auto', responseLength: 'standard', candidateProfile: {} };
  }

  setChatGPTAccount(account, model = null) {
    this.account = account || null;
    this.model = model || null;
    this.isInitialized = !!account;
  }

  setModel(model) {
    if (typeof model !== 'string' || !model.trim()) throw new Error('A ChatGPT model is required.');
    this.model = model.trim();
  }

  setInterviewPreferences(preferences = {}) {
    this.interviewPreferences = {
      ...this.interviewPreferences,
      ...preferences,
      candidateProfile: preferences.candidateProfile || this.interviewPreferences.candidateProfile || {}
    };
  }

  cancelActiveRequests() {
    let cancelled = 0;
    for (const controller of this.activeRequests.values()) {
      if (!controller.signal.aborted) {
        controller.abort();
        cancelled++;
      }
    }
    return cancelled;
  }

  _assertReady() {
    if (!this.account || !this.isInitialized) {
      throw new Error('Connect a ChatGPT account in Settings before sending requests.');
    }
    if (!this.model) throw new Error('Select an available ChatGPT model in Settings.');
  }

  _instructions(request) {
    const parts = request?.systemInstruction?.parts || [];
    return parts.map((part) => typeof part.text === 'string' ? part.text : '').filter(Boolean).join('\n\n');
  }

  _input(request) {
    if (Array.isArray(request?.input)) {
      return request.input.map((item) => {
        if (!item || !['user', 'assistant', 'developer'].includes(item.role) || typeof item.content !== 'string') {
          throw new Error('Unsupported ChatGPT input message. Messages must have a supported role and text content.');
        }
        return { role: item.role, content: item.content };
      });
    }
    if (typeof request?.input === 'string') return request.input;

    const contents = request?.contents;
    if (!Array.isArray(contents) || contents.length === 0) {
      throw new Error('Request contains no text input.');
    }
    return contents.map((item) => {
      const role = item?.role === 'model' ? 'assistant' : item?.role;
      if (!['user', 'assistant', 'developer'].includes(role)) {
        throw new Error(`Unsupported conversation role: ${item?.role || 'missing'}`);
      }
      const parts = Array.isArray(item.parts) ? item.parts : [];
      const text = [];
      for (const part of parts) {
        if (typeof part?.text === 'string') text.push(part.text);
        else if (part?.inlineData) {
          throw new Error('Image requests are not supported by the installed ChatGPT account SDK. The image was not sent; use a text-only request or an SDK version that supports image input.');
        }
      }
      if (!text.length) throw new Error('A request message has no supported text content.');
      return { role, content: text.join('\n') };
    });
  }

  _requestOptions(request, onDelta, signal) {
    this._assertReady();
    const instructions = typeof request?.instructions === 'string'
      ? request.instructions
      : this._instructions(request);
    const input = this._input(request);
    if (!instructions.trim() && !input) throw new Error('Request must contain instructions or input.');
    return {
      model: this.model,
      ...(instructions.trim() ? { instructions } : {}),
      input,
      ...(typeof onDelta === 'function' ? { onDelta } : {}),
      ...(signal ? { signal } : {})
    };
  }

  async executeRequest(request, signal) {
    const result = await this.account.streamResponse(this._requestOptions(request, null, signal));
    if (!result || typeof result.text !== 'string' || !result.text.trim()) {
      throw new Error('ChatGPT returned an empty response.');
    }
    return result.text.trim();
  }

  async executeStreamingRequest(request, onDelta, signal) {
    const result = await this.account.streamResponse(this._requestOptions(request, onDelta, signal));
    if (!result || typeof result.text !== 'string' || !result.text.trim()) {
      throw new Error('ChatGPT returned an empty streamed response.');
    }
    return result.text.trim();
  }

  _history() {
    try {
      const manager = require('../managers/session.manager');
      if (typeof manager.getConversationHistory === 'function') {
        return manager.getConversationHistory(15)
          .filter((item) => item?.content && typeof item.content === 'string' && item.role !== 'system')
          .map((item) => ({ role: item.role === 'model' || item.role === 'assistant' ? 'assistant' : 'user', content: item.content.trim() }))
          .filter((item) => item.content);
      }
    } catch (error) {
      logger.debug('Conversation history unavailable', { error: error.message });
    }
    return [];
  }

  _skillInstructions(activeSkill, programmingLanguage) {
    return promptLoader.getSkillPrompt(activeSkill, programmingLanguage) || '';
  }

  _buildTextRequest(text, activeSkill, sessionMemory, programmingLanguage, intelligent = false, interview = false) {
    const content = String(text || '').trim();
    if (!content) throw new Error('Text input cannot be empty.');
    const history = this._history().filter((item) => !(item.role === 'user' && item.content.trim() === content));
    let instructions = intelligent
      ? this.getIntelligentTranscriptionPrompt(activeSkill, programmingLanguage)
      : interview
        ? buildInterviewInstructions({ ...this.interviewPreferences, programmingLanguage })
        : this._skillInstructions(activeSkill, programmingLanguage);
    const input = [...history.slice(intelligent ? -8 : -15)];
    const formatted = interview
      ? `Captured interview turn (speaker attribution may be uncertain):\n${content}`
      : this.formatUserMessage(content, activeSkill);
    input.push({ role: 'user', content: formatted });

    if (!instructions) {
      const components = promptLoader.getRequestComponents(activeSkill, content, sessionMemory, programmingLanguage);
      instructions = components?.skillPrompt || '';
    }
    return { instructions, input };
  }

  async _processText(text, activeSkill, sessionMemory, programmingLanguage, { stream = false, onDelta = null, intelligent = false, interview = false } = {}) {
    this.requestCount++;
    const requestId = this.requestCount;
    const controller = new AbortController();
    this.activeRequests.set(requestId, controller);
    const startTime = Date.now();
    try {
      const request = this._buildTextRequest(text, activeSkill, sessionMemory, programmingLanguage, intelligent, interview);
      const response = stream
        ? await this.executeStreamingRequest(request, (delta) => {
          if (!controller.signal.aborted) onDelta?.(delta);
        }, controller.signal)
        : await this.executeRequest(request, controller.signal);
      const finalResponse = programmingLanguage ? this.enforceProgrammingLanguage(response, programmingLanguage) : response;
      logger.logPerformance(stream ? 'ChatGPT text streaming' : 'ChatGPT text processing', startTime, {
        activeSkill, responseLength: finalResponse.length, requestId
      });
      return {
        response: finalResponse,
        metadata: {
          skill: activeSkill,
          programmingLanguage,
          processingTime: Date.now() - startTime,
          requestId,
          usedFallback: false,
          ...(stream ? { streamed: true } : {}),
          ...(intelligent ? { isTranscriptionResponse: true } : {}),
          ...(interview ? { isInterviewResponse: true } : {})
        }
      };
    } catch (error) {
      if (error?.code !== 'cancelled' && !controller.signal.aborted) {
        this.errorCount++;
        logger.error('ChatGPT text processing failed', { error: error.message, activeSkill, requestId });
      }
      // A failed stream may already have delivered output or completed server-side.
      // Retrying here can submit the same prompt twice and produce duplicate work.
      throw error;
    } finally {
      this.activeRequests.delete(requestId);
    }
  }

  processTextWithSkill(text, activeSkill, sessionMemory = [], programmingLanguage = null) {
    return this._processText(text, activeSkill, sessionMemory, programmingLanguage);
  }

  processTextWithSkillStream(text, activeSkill, sessionMemory = [], programmingLanguage = null, onDelta = null) {
    return this._processText(text, activeSkill, sessionMemory, programmingLanguage, { stream: true, onDelta });
  }

  processInterviewResponse(text, activeSkill, sessionMemory = [], programmingLanguage = null) {
    return this._processText(text, activeSkill, sessionMemory, programmingLanguage, { interview: true });
  }

  processInterviewResponseStream(text, activeSkill, sessionMemory = [], programmingLanguage = null, onDelta = null) {
    return this._processText(text, activeSkill, sessionMemory, programmingLanguage, { stream: true, onDelta, interview: true });
  }

  processTranscriptionWithIntelligentResponse(text, activeSkill, sessionMemory = [], programmingLanguage = null) {
    return this._processText(text, activeSkill, sessionMemory, programmingLanguage, { intelligent: true, interview: true });
  }

  processTranscriptionWithIntelligentResponseStream(text, activeSkill, sessionMemory = [], programmingLanguage = null, onDelta = null) {
    return this._processText(text, activeSkill, sessionMemory, programmingLanguage, { stream: true, onDelta, intelligent: true, interview: true });
  }

  formatImageInstruction(activeSkill, programmingLanguage) {
    const langNote = programmingLanguage ? ` Use only ${programmingLanguage.toUpperCase()} for any code.` : '';
    return `Analyze this image for a ${String(activeSkill || 'general').toUpperCase()} question. Extract the problem and provide a helpful explanation.${langNote}`;
  }

  async _processImage(imageBuffer, mimeType, activeSkill, programmingLanguage, onDelta = null) {
    if (!Buffer.isBuffer(imageBuffer) || !imageBuffer.length) throw new Error('Invalid image buffer provided.');
    if (typeof mimeType !== 'string' || !/^image\/(png|jpeg|webp|gif)$/i.test(mimeType)) throw new Error('Unsupported image MIME type.');
    // Validate and report SDK limitations before making a request; never discard the image silently.
    this._input({ contents: [{ role: 'user', parts: [{ inlineData: { data: imageBuffer.toString('base64'), mimeType } }] }] });
    const request = {
      instructions: this._skillInstructions(activeSkill, programmingLanguage),
      input: `${this.formatImageInstruction(activeSkill, programmingLanguage)}\n\n[image data: ${mimeType}, ${imageBuffer.length} bytes]`
    };
    const response = onDelta
      ? await this.executeStreamingRequest(request, onDelta)
      : await this.executeRequest(request);
    const finalResponse = programmingLanguage ? this.enforceProgrammingLanguage(response, programmingLanguage) : response;
    return {
      response: finalResponse,
      metadata: {
        skill: activeSkill, programmingLanguage, requestId: this.requestCount,
        isImageAnalysis: true, mimeType, streamed: !!onDelta
      }
    };
  }

  async processImageWithSkill(imageBuffer, mimeType, activeSkill, sessionMemory = [], programmingLanguage = null) {
    this.requestCount++;
    const startTime = Date.now();
    try {
      const result = await this._processImage(imageBuffer, mimeType, activeSkill, programmingLanguage);
      result.metadata.processingTime = Date.now() - startTime;
      return result;
    } catch (error) {
      this.errorCount++;
      logger.error('ChatGPT image processing failed', { error: error.message, activeSkill, requestId: this.requestCount });
      throw error;
    }
  }

  async processImageWithSkillStream(imageBuffer, mimeType, activeSkill, sessionMemory = [], programmingLanguage = null, onDelta = null) {
    this.requestCount++;
    const startTime = Date.now();
    try {
      const result = await this._processImage(imageBuffer, mimeType, activeSkill, programmingLanguage, onDelta);
      result.metadata.processingTime = Date.now() - startTime;
      return result;
    } catch (error) {
      this.errorCount++;
      logger.error('ChatGPT image streaming failed', { error: error.message, activeSkill, requestId: this.requestCount });
      throw error;
    }
  }

  formatUserMessage(text, activeSkill) {
    return `Context: ${String(activeSkill || 'general').toUpperCase()} analysis request\n\nText to analyze:\n${text}`;
  }

  getIntelligentTranscriptionPrompt(activeSkill, programmingLanguage) {
    return buildInterviewInstructions({ ...this.interviewPreferences, programmingLanguage, activeSkill });
  }

  generateIntelligentFallbackResponse(text, activeSkill) {
    const skill = String(activeSkill || 'general');
    const response = isLikelyInterviewQuestion(text)
      ? "The connected model is unavailable right now, so no interview answer was generated. Please retry when the connection is restored."
      : `No interview question was detected. The transcript remains available in the ${skill} session.`;
    return {
      response,
      metadata: {
        skill,
        processingTime: 0,
        requestId: this.requestCount,
        usedFallback: true,
        isTranscriptionResponse: true
      }
    };
  }

  enforceProgrammingLanguage(text, programmingLanguage) {
    if (!text || !programmingLanguage) return text;
    const tags = { cpp: 'cpp', c: 'c', python: 'python', java: 'java', javascript: 'javascript', js: 'javascript' };
    const tag = tags[String(programmingLanguage).toLowerCase()] || String(programmingLanguage).toLowerCase();
    return String(text).replace(/```([^\n]*)\n/g, (match, info) =>
      info.trim().split(/\s+/)[0].toLowerCase() === tag ? match : `\`\`\`${tag}\n`
    );
  }

  async testConnection() {
    try {
      this._assertReady();
      const start = Date.now();
      const result = await this.account.streamResponse({ model: this.model, input: 'Reply with exactly: OK' });
      return { success: result.text.trim() === 'OK', response: result.text, model: this.model, latency: Date.now() - start };
    } catch (error) {
      return { success: false, error: error.message || 'ChatGPT connection test failed.' };
    }
  }

  getStats() {
    return { isInitialized: this.isInitialized, model: this.model, requestCount: this.requestCount, errorCount: this.errorCount };
  }
}

const llmService = new LLMService();
module.exports = llmService;
module.exports.LLMService = LLMService;
