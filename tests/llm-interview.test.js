const assert = require('node:assert/strict');
const { after, test } = require('node:test');
const loggerPath = require.resolve('../src/core/logger');
require.cache[loggerPath] = {
  id: loggerPath,
  filename: loggerPath,
  loaded: true,
  exports: { createServiceLogger: () => ({ debug() {}, info() {}, warn() {}, error() {}, logPerformance() {} }) }
};
const { LLMService } = require('../src/services/llm.service');

test('interview request avoids duplicating the current turn from session history', () => {
  const service = new LLMService();
  service._history = () => [
    { role: 'user', content: 'Tell me about yourself.' },
    { role: 'assistant', content: 'Previous answer.' }
  ];
  const request = service._buildTextRequest('Tell me about yourself.', 'dsa', [], 'cpp', true, true);
  assert.deepEqual(request.input, [
    { role: 'assistant', content: 'Previous answer.' },
    { role: 'user', content: 'Captured interview turn (speaker attribution may be uncertain):\nTell me about yourself.' }
  ]);
  assert.match(request.instructions, /never speak as ChatGPT/i);
});

test('ChatGPT cancellation signal aborts an active stream and suppresses late deltas', async () => {
  const service = new LLMService();
  let receivedSignal;
  service._history = () => [];
  service.setChatGPTAccount({
    streamResponse({ signal, onDelta }) {
      receivedSignal = signal;
      onDelta('first');
      return new Promise((resolve, reject) => {
        signal.addEventListener('abort', () => {
          onDelta('late');
          const error = new Error('cancelled');
          error.code = 'cancelled';
          reject(error);
        }, { once: true });
      });
    }
  }, 'test-model');
  const deltas = [];
  const pending = service.processInterviewResponseStream(
    'What did you learn from your last project?', 'dsa', [], null, (delta) => deltas.push(delta)
  );
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(receivedSignal instanceof AbortSignal);
  assert.equal(service.cancelActiveRequests(), 1);
  await assert.rejects(pending, { code: 'cancelled' });
  assert.deepEqual(deltas, ['first']);
  assert.equal(service.activeRequests.size, 0);
});

test('failed speech fallback does not greet or impersonate an assistant', () => {
  const service = new LLMService();
  const result = service.generateIntelligentFallbackResponse('Tell me about yourself.', 'dsa');
  assert.match(result.response, /no interview answer was generated/i);
  assert.doesNotMatch(result.response, /hello|chatgpt|how can i help/i);
});
