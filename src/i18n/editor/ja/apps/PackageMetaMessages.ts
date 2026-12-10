// src/i18n/editor/ja/apps/PackageMetaMessages.ts
// PackageBasicInfo / PackageSystemInfo / PackageDistributionInfo の labelKey / descriptionKey 用

export const packageMetaMessages = {
  packageMeta: {
    system: {
      latestVersionTitle: '最新バージョンを入手',
      appName: {
        label: 'アプリ名',
        description: 'パッケージの生成元アプリ',
      },
      appVersion: {
        label: 'アプリバージョン',
      },
      dataVersion: {
        label: 'データバージョン',
        description: 'データのスキーマバージョン',
      },
    },
    distribution: {
      license: {
        label: 'ライセンス',
        description: 'omikujiData.js のライセンス。画像などは対象外です',
      },
      url: {
        label: '配布サイトURL',
        unset: '未設定',
      },
    },
    basic: {
      id: {
        description: 'プラグインでの保存名',
        confirmTitle: 'IDを変更しますか？',
        confirmText: '変更すると、パッケージIDを再生成します。',
        confirm: '変更する',
        cancel: 'キャンセル',
      },
      name: {
        label: 'パッケージ名',
      },
      description: {
        label: 'パッケージ説明',
      },
      version: {
        label: 'バージョン',
      },
      author: {
        label: '作者',
      },
      tags: {
        label: 'タグ',
      },
    },
  },
} as const
