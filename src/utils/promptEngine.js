export function createPrompt(type, text, meta = {}) {
  return {
    type,
    text,
    meta,
    createdAt: new Date().toISOString(),
  }
}

export function dispatchTrainingPrompt(prompt, options = {}) {
  const { voiceEnabled = false } = options

  if (
    voiceEnabled &&
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  ) {
    const utterance = new SpeechSynthesisUtterance(prompt.text)
    utterance.lang = 'zh-CN'
    utterance.rate = 0.95
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    return { mode: 'voice', prompt }
  }

  return { mode: 'text', prompt }
}
