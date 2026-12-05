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
        description: 'アプリのバージョン',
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
        description: 'パッケージの配布サイトやプロジェクトページのURL',
        unset: '未設定',
      },
    },
    basic: {
      id: {
        description: 'プラグインでの保存名',
        regenerate: '再生成',
        confirmTitle: 'IDを変更しますか？',
        confirmText: '変更すると、パッケージIDを再生成します。',
        confirm: '変更する',
        cancel: 'キャンセル',
      },
      name: {
        label: 'パッケージ名',
        description: 'パッケージ（データ）の名前',
      },
      description: {
        label: 'パッケージ説明',
        description: '表示できる内容の概要',
      },
      version: {
        label: 'バージョン',
        description: 'パッケージのバージョン',
      },
      author: {
        label: '作者',
        description: 'パッケージの作成者',
      },
      tags: {
        label: 'タグ',
        description: 'パッケージの分類タグ',
      },
    },
  },
} as const
