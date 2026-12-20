'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const {
  INTERVIEW_MODES,
  RESPONSE_LENGTHS,
  normalizeCandidateProfile
} = require('../services/interview-context');

const DEFAULT_PREFERENCES = Object.freeze({
  interviewMode: 'auto',
  responseLength: 'standard',
  candidateProfile: normalizeCandidateProfile()
});

class InterviewPreferencesStore {
  constructor(filePath) {
    if (typeof filePath !== 'string' || !path.isAbsolute(filePath)) {
      throw new Error('Interview preferences require an absolute file path.');
    }
    this.filePath = filePath;
  }

  load() {
    try {
      const parsed = JSON.parse(fs.readFileSync(this.filePath, 'utf8'));
      return this._normalize(parsed);
    } catch (_) {
      return this._normalize(DEFAULT_PREFERENCES);
    }
  }

  save(update = {}) {
    const next = this._normalize({ ...this.load(), ...update });
    const directory = path.dirname(this.filePath);
    fs.mkdirSync(directory, { recursive: true, mode: 0o700 });
    const tempPath = `${this.filePath}.${process.pid}.${crypto.randomUUID()}.tmp`;
    try {
      fs.writeFileSync(tempPath, `${JSON.stringify(next, null, 2)}\n`, { mode: 0o600 });
      fs.renameSync(tempPath, this.filePath);
    } catch (error) {
      try { fs.unlinkSync(tempPath); } catch (_) { /* no temporary file remains */ }
      throw error;
    }
    return next;
  }

  _normalize(value = {}) {
    const mode = INTERVIEW_MODES.includes(value.interviewMode) ? value.interviewMode : DEFAULT_PREFERENCES.interviewMode;
    const responseLength = RESPONSE_LENGTHS.includes(value.responseLength)
      ? value.responseLength
      : DEFAULT_PREFERENCES.responseLength;
    return {
      interviewMode: mode,
      responseLength,
      candidateProfile: normalizeCandidateProfile(value.candidateProfile)
    };
  }
}

module.exports = { InterviewPreferencesStore, DEFAULT_PREFERENCES };
