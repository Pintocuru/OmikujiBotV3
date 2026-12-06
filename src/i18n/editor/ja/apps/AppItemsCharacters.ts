// src/i18n/editor/ja/apps/AppItemsCharacters.ts
export const appItemsCharactersMessages = {
  appHeader: {
    title: 'おみくじBOT エディター',
  },
  characterImage: {
    newEmotionPlaceholder: '新しいエモーションキー（例: surprised）',
    numericKeyError: '数字だけのキーは使えません。英字を含めてください。',
    add: '追加',
    animation: {
      title: 'アニメーション・プレビュー',
      type: '動作タイプ',
      speed: 'アニメーション速度(秒)',
      fast: '速い',
      slow: '遅い',
      loop: 'ループ再生',
      once: '1回のみ再生',
      none: 'アニメーションなし',
    },
    editModal: {
      title: 'エモート画像の編集',
      noneSelected: 'エモートが選択されていません',
      confirmDelete: '「{name}」を削除しますか？',
    },
    item: {
      name: 'エモーション名',
      keyLabel: 'キー',
      copyLabel: '{label}(コピー)',
      keyEmpty: 'キーを入力',
      keyInvalidChar: 'キーに / と \\ は使えません',
      keyDuplicate: 'このキーはすでに使用されています',
    },
    layer: {
      title: '画像レイヤー',
      add: 'レイヤーを追加',
      moveUp: 'レイヤーを上へ移動',
      moveDown: 'レイヤーを下へ移動',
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
      placePre: '画像ファイルは事前に',
      placeCode: ' images/[キャラクターID] ',
      placePost: 'フォルダ内に配置（例: images/chocolate/default.webp）',
      detect:
        '「{button}」は1枚目の画像を「キャラクターID/感情キー.拡張子」で検索し、見つかったパスを入力します。拡張子は webp → png → gif → jpg → jpeg → svg → webm → mp4 の順に検索します。',
      status:
        '画像の読み込み結果はパスの下に表示されます。「読み込めません」と表示された場合は、パスの綴りと配置を確認してください。',
      layerFeature: 'レイヤー機能:',
      layerDesc:
        '各エモーションに複数の画像を設定できます。上のレイヤーほど手前に表示されます（配列の0番が最前面）。',
    },
  },
  characterService: {
    base64: {
      label: 'わんコメ表示用画像',
      desc: 'Base64形式で保存',
      alt: 'Base64画像プレビュー',
      reset: 'Base64画像を初期化',
    },
    voice: {
      label: 'わんコメPost',
      come: 'わんコメへのPost',
      desc: 'Post（投稿）の種類',
      note1: 'わんコメに専用の枠を作成すると、各キャラクターごとに',
      noteCode: '「読み上げ」設定',
      note2: 'を個別に設定できます。',
      seeAlso: '詳しくは',
      link: '読み上げ機能を使う',
      readIt: 'を参照',
      frameLabel: '枠のID名',
      frameDesc: '空欄なら、わんコメの最上段の枠を使用',
      voiceNote1: 'わんコメの「規定読み上げエンジン」のボイスで読み上げます。',
      voiceNote2: 'ジェネレーターにはコメントを表示しません。',
    },
    // CharacterEditor 上部のカード(色・コメント表現)
    cards: {
      edit: 'カラー編集',
      displayName: '表示するキャラクター名',
      displayNameDesc: 'ジェネレーターに表示',
      colorSample: 'こんにちは！色の見え方はこんな感じです',
      colorNames: { name: '名前', text: '本文', background: '背景', accent: 'アクセント' },
    },
  },
} as const
