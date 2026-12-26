// src/i18n/editor/ja/apps/AppItemsCharacters.ts
export const appItemsCharactersMessages = {
  appHeader: {
    title: 'おみくじBOT エディター',
  },
  characterImage: {
    newEmotionPlaceholder: '新しいエモーションキー（例: surprised）',
    numericKeyError: '数字だけのキーは使えません。英字を含めてください。',
    animation: {
      title: 'アニメーション・プレビュー',
      loop: 'ループ再生',
    },
    editModal: {
      title: 'エモート画像の編集',
      confirmDelete: '「{name}」を削除しますか？',
    },
    item: {
      copyLabel: '{label}(コピー)',
      label: '表示名',
      key: 'キー',
      keyLocked: 'default のキーは変更できません。',
      keyRenamed: 'キーを変えても、シナリオで指定した参照先は自動では書き換わりません。',
      keyEmpty: 'キーを入力',
      keyInvalidChar: 'キーに / と \\ は使えません',
      keyDuplicate: 'このキーはすでに使用されています',
    },
    layer: {
      title: '画像レイヤー',
      add: 'レイヤーを追加',
      remove: 'レイヤーを削除',
      path: 'レイヤー{n}の画像パス',
      detect: '画像を検出',
      detectNotFound:
        '「{base}」の画像が見つかりません。imagesフォルダ内の配置と、キャラクターkey・エモートkeyを確認してください。',
      status: {
        checking: '確認中…',
        error: '画像を読み込めません。パスを確認',
      },
    },
    preset: {
      label: 'プリセット:',
    },
    help: {
      title: '画像設定のヘルプ',
      place: '画像ファイルは事前に {code} フォルダ内に配置（例: images/chocolate/default.webp）',
      detect:
        '「{button}」は1枚目の画像を「キャラクターID/感情キー.拡張子」で検索し、見つかったパスを入力します。拡張子は webp → png → gif → jpg → jpeg → svg → webm → mp4 の順に検索します。',
      status:
        '画像の読み込み結果はパスの下に表示されます。「読み込めません」と表示された場合は、パスの綴りと配置を確認してください。',
      layerFeature: 'レイヤー機能:',
      layerDesc: '各エモーションに複数の画像を設定できます。上のレイヤーほど手前に表示されます（配列の0番が最前面）。',
    },
  },
  characterService: {
    base64: {
      label: 'わんコメ表示用画像',
      desc: 'Base64形式で保存',
      reset: 'Base64画像を初期化',
    },
    voice: {
      label: 'わんコメPost',
      come: 'Post方法',
      note1: 'わんコメに専用の枠を作成すると、各キャラクターごとに「読み上げ」設定を個別に設定できます。',
      seeAlso: '詳しくはこちら',
      link: '読み上げ機能を使う',
      frameLabel: '枠のID名',
      frameDesc: '空欄なら、わんコメの最上段の枠を使用',
      voiceNote1: 'わんコメの「規定読み上げエンジン」のボイスで読み上げます。',
      voiceNote2: 'ジェネレーターにはコメントを表示しません。',
    },
    // CharacterEditor 上部のカード(色・コメント表現)
    cards: {
      edit: 'カラー編集',
      displayName: '表示するキャラクター名',
      colorSample: 'こんにちは！色の見え方はこんな感じです',
      colorNames: { name: '名前', text: '本文', background: '背景', accent: 'アクセント' },
    },
  },
} as const
