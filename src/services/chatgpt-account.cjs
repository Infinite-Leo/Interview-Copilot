'use strict';

/**
 * Main-process wrapper around @siwc/local. Credentials remain inside the SDK;
 * its credential encryption is backed by Electron safeStorage / macOS Keychain.
 */
class ChatGPTAccount {
  constructor({ safeStorage, shell, app }) {
    if (!safeStorage || !shell || !app) throw new Error('safeStorage, shell and app are required');
    this.safeStorage = safeStorage;
    this.shell = shell;
    this.app = app;
    this.client = null;
    this.initializing = null;
  }

  async initialize() {
    if (this.client) return this.client;
    if (this.initializing) return this.initializing;
    this.initializing = (async () => {
      if (!this.safeStorage.isEncryptionAvailable()) {
        throw new Error('macOS secure credential storage is unavailable.');
      }
      const sdk = await import('@siwc/local');
      const encryption = {
        id: 'electron-safe-storage',
        isAvailable: () => this.safeStorage.isEncryptionAvailable(),
        encrypt: (plain) => this.safeStorage.encryptString(plain),
        decrypt: (cipher) => this.safeStorage.decryptString(Buffer.from(cipher)),
      };
      this.client = sdk.createChatGPT({
        appName: 'OpenCluely',
        appId: 'opencluely-desktop',
        redirectPort: 8787,
        storageDir: this.app.getPath('userData'),
        credentialEncryption: encryption,
        openBrowser: async (url) => {
          const parsed = new URL(url);
          if (parsed.origin !== 'https://auth.openai.com') {
            throw new Error('Blocked unexpected sign-in URL.');
          }
          await this.shell.openExternal(url);
        },
      });
      return this.client;
    })();
    try { return await this.initializing; }
    finally { this.initializing = null; }
  }

  async _client() { return this.client || this.initialize(); }
  _publicSession(session) {
    return {
      status: session.status,
      sharing: !!session.sharing,
      profileLabel: session.profileLabel || null,
      error: session.error || null,
    };
  }
  async getSession() {
    const c = await this._client();
    return this._publicSession(await c.getSession());
  }
  async signIn() { const c = await this._client(); return this._publicSession(await c.signIn()); }
  async cancelSignIn() { const c = await this._client(); c.cancelSignIn(); return { cancelled: true }; }
  async listModels() {
    const c = await this._client();
    const s = await c.getSession();
    if (s.status !== 'connected' || !s.sharing) throw new Error('Sign in and enable ChatGPT usage sharing before loading models.');
    return c.listModels();
  }
  async streamResponse({ model, instructions, input, onDelta, signal }) {
    const c = await this._client();
    const s = await c.getSession();
    if (s.status !== 'connected' || !s.sharing) {
      throw new Error('ChatGPT account is not connected with usage sharing enabled.');
    }
    if (typeof model !== 'string' || !model.trim()) throw new Error('A ChatGPT model must be selected.');
    if (!(typeof input === 'string' || Array.isArray(input))) throw new Error('ChatGPT input must be text or text messages.');
    return c.streamResponse({ model, instructions, input, onDelta, signal });
  }
  async selectProfile(id) { const c = await this._client(); return c.selectProfile(id); }
  async testConnection(modelOverride) {
    const c = await this._client();
    const s = await c.getSession();
    if (s.status !== 'connected' || !s.sharing) throw new Error('ChatGPT account is not connected with usage sharing enabled.');
    const models = await c.listModels();
    if (!models.length) throw new Error('No ChatGPT models are available to this account.');
    const model = models.find(m => m.slug === modelOverride) || models.find(m => /gpt/i.test(m.slug)) || models[0];
    const startedAt = Date.now();
    const result = await c.streamResponse({ model: model.slug, input: 'Reply with exactly: OK' });
    return {
      success: result.text.trim() === 'OK',
      response: result.text,
      model: model.slug,
      latency: Date.now() - startedAt,
    };
  }
  async disconnect() { const c = await this._client(); await c.disconnect(); return this.getSession(); }
}

module.exports = { ChatGPTAccount };
