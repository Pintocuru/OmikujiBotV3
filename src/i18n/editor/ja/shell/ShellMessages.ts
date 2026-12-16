// src/i18n/editor/ja/shell/ShellMessages.ts
export const shellMessages = {
  shell: {
    navigation: { label: 'エディター内ナビゲーション', back: '戻る', forward: '進む', top: 'TOPページへ戻る' },
    contentTabs: { dev: '開発' },
    topBar: {
      language: '言語(Language)',
      sidebar: 'メニューを開閉',
      themeLight: 'ライトモードに切り替え',
      themeDark: 'ダークモードに切り替え',
      generator: {
        editor: 'エディター',
        checking: 'わんコメ確認中...',
        unavailable: 'ジェネレーター使用不可',
        label: 'ジェネレーター',
        return: 'エディターに戻る',
        unavailableTip: 'わんコメに接続できません。起動後にクリックして再確認',
        showTip: 'ジェネレーターを表示して動作を確認',
      },
    },
    generator: {
      loading: 'ジェネレーターを読み込み中...',
      width: '横幅(px)',
      height: '縦幅(px)',
      fit: '全体に合わせる',
      scale: '表示倍率',
      background: { checker: '透過', dark: '黒', light: '白' },
    },
    generatorView: {
      resetSession: 'セッションリセット',
      tools: 'ツール',
    },
    issues: {
      dropped: '{count}件除外 ({breakdown})',
      defaulted: '{count}件を既定値に戻した ({breakdown})',
      categoryCount: '{category}: {count}',
      explanation: '不正なデータを除外しました。このまま保存すると、除外したデータは保存先から削除されます。',
      dropAction: '除外',
      defaultAction: '既定値に戻した',
      whole: '(全体)',
    },
    save: {
      more: '保存先を選ぶ',
      preset: 'プリセットとして保存',
      presetTip: '名前を付けて保存し、そのファイルを開く',
      presetPrompt: 'ファイル名を入力',
      presetNameEmpty: 'ファイル名を入力',
      presetNameInvalid: '使えない文字が含まれています ( \\ / : * ? " < > | )',
      presetNameTaken: '同名のファイルがあります',
      omikujiData: 'omikujiData.js に保存',
    },
  },
} as const
