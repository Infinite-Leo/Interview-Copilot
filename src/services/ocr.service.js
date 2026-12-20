'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');
const { promisify } = require('util');

const execFileAsync = promisify(execFile);

class OCRService {
  constructor({ appRoot = path.resolve(__dirname, '../..'), platform = process.platform } = {}) {
    this.appRoot = appRoot;
    this.platform = platform;
  }

  getVisionScriptPath() {
    const root = this.appRoot.endsWith('.asar') ? `${this.appRoot}.unpacked` : this.appRoot;
    return path.join(root, 'scripts', 'vision_ocr.swift');
  }

  async recognizeImage(imageBuffer) {
    if (!Buffer.isBuffer(imageBuffer) || !imageBuffer.length) throw new Error('No screenshot image was supplied to OCR.');
    const tempPath = path.join(os.tmpdir(), `opencluely-ocr-${process.pid}-${crypto.randomUUID()}.png`);
    fs.writeFileSync(tempPath, imageBuffer, { mode: 0o600, flag: 'wx' });
    try {
      if (this.platform === 'darwin') return await this._recognizeWithVision(tempPath);
      return await this._recognizeWithTesseract(tempPath);
    } finally {
      try { fs.unlinkSync(tempPath); } catch (_) { /* best-effort removal of this unique temporary screenshot */ }
    }
  }

  async _recognizeWithVision(imagePath) {
    const scriptPath = this.getVisionScriptPath();
    if (!fs.existsSync(scriptPath)) throw new Error('The bundled macOS Vision OCR helper is missing.');
    let result;
    try {
      result = await execFileAsync('swift', [scriptPath, imagePath], { timeout: 45000, maxBuffer: 2 * 1024 * 1024 });
    } catch (error) {
      throw new Error(`macOS Vision OCR failed: ${error.message}`);
    }
    let parsed;
    try { parsed = JSON.parse(result.stdout); }
    catch (_) { throw new Error('macOS Vision OCR returned an invalid result.'); }
    const text = typeof parsed.text === 'string' ? parsed.text.trim() : '';
    if (!text) throw new Error('No readable text was found on the captured screen.');
    return { text, engine: 'macOS Vision' };
  }

  async _recognizeWithTesseract(imagePath) {
    let result;
    try {
      result = await execFileAsync('tesseract', [imagePath, 'stdout', '-l', 'eng'], { timeout: 45000, maxBuffer: 2 * 1024 * 1024 });
    } catch (error) {
      if (error.code === 'ENOENT') {
        throw new Error('Screen OCR is unavailable on this platform. Install the Tesseract command-line tool or use macOS Vision.');
      }
      throw new Error(`Tesseract OCR failed: ${error.message}`);
    }
    const text = String(result.stdout || '').trim();
    if (!text) throw new Error('No readable text was found on the captured screen.');
    return { text, engine: 'Tesseract' };
  }
}

module.exports = OCRService;
