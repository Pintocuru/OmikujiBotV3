// src/common/MockBot/BotMessagePresetsEn.ts
// Bot投稿文のダミー文言(en)。未対応の言語は ja にフォールバックする(previewPresets 側で処理)。

/** omikuji: fortune result (structured text for KujibikiPanel slots) */
export const OMIKUJI_PRESETS_EN = [
  // Moved from the KujibikiPanelPreview i18n samples (s1-s6)
  { result: 'Great Luck', detail: 'Your fortune is on the rise. Bold moves will pay off.' },
  { result: 'Good Luck', detail: 'Steady, patient progress will open the way.' },
  { result: 'Small Luck', detail: 'Treasure the little joys. Happiness is hiding close by.' },
  { result: 'Fair Luck', detail: 'Now is the time to sow seeds. Careful effort will grow into great rewards.' },
  { result: 'Future Luck', detail: 'Do not rush. Prepare well and signs of improvement will surely come.' },
  { result: 'Bad Luck', detail: 'The calm before the storm. Do not force things; focus on getting yourself in order.' },
  {
    result: 'Great Luck',
    detail: 'When in doubt, pick what you like. Your gut feeling is sharp today.',
    subResult: 'Word of the day',
    subDetail: 'A deep breath is preparation enough',
  },
  {
    result: 'Fair Luck',
    detail: 'A casual chat with someone brings luck in an unexpected way.',
    subResult: 'Lucky item',
    subDetail: 'A regular viewer saying hi',
  },
] as const

/** greeting: fixed announcements (stream start, break, closing, etc.) */
export const GREETING_PRESETS_EN = [
  'Good evening, the stream is starting. Taking it easy again today',
  'Hello! Thanks for coming back today',
  'First time here? Welcome! Newcomers are always welcome',
  'Thanks for waiting, the stream is starting now!',
  'I will announce when everything is ready. Hang tight for a moment',
  "That's it for today. Thanks for watching, see you next time",
  'Thanks for watching! Feel free to leave whenever you like',
  'Taking a short break soon. Wait for me just a moment',
] as const
