'use strict';

function storeTypedQuestion(lifecycle, text, addUserInput) {
  if (!lifecycle.canStartOperation()) {
    const paused = lifecycle.state === 'PAUSED';
    return {
      success: false,
      error: paused
        ? 'Assistance is paused. Resume it in Settings before requesting an answer.'
        : 'Assistance is stopping. Wait for it to finish stopping before requesting an answer.'
    };
  }
  if (typeof text !== 'string' || !text.trim()) {
    return { success: false, error: 'Enter a message before sending.' };
  }
  const normalized = text.trim();
  addUserInput(normalized, 'chat');
  return { success: true, text: normalized };
}

module.exports = { storeTypedQuestion };
