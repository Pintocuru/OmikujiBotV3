// src/i18n/editor/en/apps/AppItemsCharacters.ts
export const appItemsCharactersMessages = {
  appHeader: { title: 'OmikujiBot Editor' },
  characterImage: {
    newEmotionPlaceholder: 'New emotion key (e.g. surprised)',
    numericKeyError: 'Numeric-only keys are not allowed. Include letters.',
    animation: {
      title: 'Animation preview',
      loop: 'Loop',
    },
    editModal: {
      title: 'Edit emote image',
      confirmDelete: 'Delete "{name}"?',
    },
    item: {
      copyLabel: '{label} (copy)',
      label: 'Name',
      key: 'Key',
      keyLocked: 'The default key cannot be changed.',
      keyRenamed: 'Renaming the key does not update references in scenarios.',
      keyEmpty: 'Enter a key',
      keyInvalidChar: 'Key cannot contain / or \\',
      keyDuplicate: 'This key is already in use',
    },
    layer: {
      title: 'Image layers',
      add: 'Add layer',
      remove: 'Remove layer',
      path: 'Layer {n} image path',
      detect: 'Detect image',
      detectNotFound:
        'No image found for "{base}". Check placement under the images folder and the character/emote keys.',
      status: { checking: 'Checking…', error: 'Cannot load image. Check the path' },
    },
    preset: { label: 'Preset:' },
    help: {
      title: 'Image setup help',
      place: 'Place image files under {code} in advance (e.g. images/chocolate/default.webp)',
      detect:
        '"{button}" searches for the first image as "characterID/emotionKey.ext" and fills the path. Extension order: webp → png → gif → jpg → jpeg → svg → webm → mp4.',
      status:
        'Load status appears under the path. If it says "cannot load", check the path spelling and file placement.',
      layerFeature: 'Layers:',
      layerDesc: 'Each emotion can have multiple images. Higher layers appear in front (index 0 is frontmost).',
    },
  },
  characterService: {
    base64: {
      label: 'OneComme display image',
      desc: 'Stored as Base64',
      reset: 'Reset Base64 image',
    },
    voice: {
      label: 'OneComme Post',
      come: 'Post method',
      note1: 'Create a dedicated frame in OneComme to set readout options per character.',
      seeAlso: 'See also',
      link: 'Using readout',
      frameLabel: 'Frame ID',
      frameDesc: 'Blank uses the topmost OneComme frame',
      voiceNote1: 'Uses the default OneComme readout engine voice.',
      voiceNote2: 'Comments are not shown in the Generator.',
    },
    cards: {
      edit: 'Edit colors',
      displayName: 'Display character name',
      colorSample: 'Hello! This is how the colors look',
      colorNames: { name: 'Name', text: 'Body', background: 'Background', accent: 'Accent' },
    },
  },
} as const
