const assert = require('node:assert/strict');
const os = require('node:os');
const path = require('node:path');
const { after, test } = require('node:test');
const { mkdtempSync, rmSync } = require('node:fs');

const {
  buildInterviewInstructions,
  detectInterviewQuestionType,
  isDuplicateInterviewQuestion,
  isLikelyInterviewQuestion,
  normalizeCandidateProfile
} = require('../src/services/interview-context');
const { InterviewPreferencesStore } = require('../src/core/interview-preferences');

const testDirectory = mkdtempSync(path.join(os.tmpdir(), 'opencluely-interview-context-'));
after(() => rmSync(testDirectory, { recursive: true, force: true }));

test('detects personal-introduction and follow-up questions without a question mark', () => {
  assert.equal(isLikelyInterviewQuestion('Tell me about yourself.'), true);
  assert.equal(isLikelyInterviewQuestion('And what did you learn from that?', true), true);
  assert.equal(detectInterviewQuestionType('Tell me about yourself.'), 'resume');
  assert.equal(detectInterviewQuestionType('And what did you learn from that?', true), 'follow-up');
});

test('suppresses only exact repeated interview turns inside the duplicate window', () => {
  assert.equal(isDuplicateInterviewQuestion('Tell me about yourself?', 'Tell me about yourself.', 1200), true);
  assert.equal(isDuplicateInterviewQuestion('Tell me about a project', 'Tell me about yourself.', 1200), false);
  assert.equal(isDuplicateInterviewQuestion('Tell me about yourself?', 'Tell me about yourself.', 16000), false);
});

test('does not turn short greetings or candidate statements into interview answers', () => {
  assert.equal(isLikelyInterviewQuestion('Hello, good morning.'), false);
  assert.equal(isLikelyInterviewQuestion('I led a small migration project last year.'), false);
});

test('system instructions ground candidate claims and avoid generic assistant greetings', () => {
  const prompt = buildInterviewInstructions({
    mode: 'behavioral',
    responseLength: 'quick',
    candidateProfile: { name: 'Asha', projects: 'Built a payments dashboard used by 40 stores.' }
  });
  assert.match(prompt, /never speak as ChatGPT/i);
  assert.match(prompt, /Situation, Task, Action, Result/);
  assert.match(prompt, /Asha/);
  assert.match(prompt, /Never invent experience/);
});

test('missing candidate facts use placeholders and profile values are bounded', () => {
  const prompt = buildInterviewInstructions({ candidateProfile: {} });
  assert.match(prompt, /\[placeholders\]/);
  assert.equal(normalizeCandidateProfile({ name: 'x'.repeat(500) }).name.length, 120);
});

test('preferences persist validated mode, length, and profile to the requested app-data path', () => {
  const filePath = path.join(testDirectory, 'user-data', 'interview-preferences.json');
  const store = new InterviewPreferencesStore(filePath);
  const saved = store.save({
    interviewMode: 'system-design',
    responseLength: 'detailed',
    candidateProfile: { targetRole: 'Backend Engineer' }
  });
  assert.equal(saved.interviewMode, 'system-design');
  assert.equal(saved.responseLength, 'detailed');
  assert.equal(new InterviewPreferencesStore(filePath).load().candidateProfile.targetRole, 'Backend Engineer');
  assert.equal(store.save({ interviewMode: 'not-a-mode' }).interviewMode, 'auto');
});
