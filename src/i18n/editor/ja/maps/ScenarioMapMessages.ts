// src/i18n/editor/ja/maps/ScenarioMapMessages.ts
export const scenarioMapMessages = {
  mapText: {
    gameMeta: {
      GouseiSuika: {
        label: 'スイカジェネレーター',
        description: '米兜科技 - 合成大西瓜風のおみくじ',
      },
      CommentBot: {
        label: 'コメントBOT',
        description: 'BOTとしてわんコメにコメントを自動投稿する拡張スクリプト',
      },
      UserTagRegister: {
        label: 'ユーザータグ登録',
        description: 'コメントをきっかけに、ユーザーのタグ（属性）を自動登録する拡張スクリプト',
      },
    },
    // ゲームの入力欄・出力変数の説明 (宣言は src/games/scripts/**/meta.ts)
    gameParams: {
      GouseiSuika: {
        mode: {
          label: 'モード',
          description: '遊ぶ果物の種類',
          options: { watermelon: 'スイカ', pumpkin: 'カボチャ', whale: 'クジラ' },
        },
        life: { label: 'ライフ', description: 'ゲームのライフ (1〜99)。空欄なら 3' },
      },
      CommentBot: {
        locale: { label: '言語', description: 'コメントと投稿者名の言語。空欄なら日本語' },
        theme: { label: 'テーマ', description: '投稿するコメントの種類' },
        name: { label: '投稿者名', description: '空欄ならランダム' },
        comments: { label: 'コメント', description: 'カンマ区切りで指定。空欄ならテーマから選びます' },
        users: { label: '人数', description: '投稿者の人数 (範囲外は自動で丸めます)' },
      },
      UserTagRegister: {
        key: { label: 'タグのキー', description: '登録先の分類名 (例: 都道府県、誕生日)' },
        mode: {
          label: '値の決め方',
          description: '固定値を登録するか、コメントから正規表現で抽出するか',
          options: { fixed: '固定値', regex: '正規表現で抽出' },
        },
        value: { label: '固定値', description: '値の決め方が「固定値」のときに登録する値' },
        pattern: {
          label: '正規表現',
          description: 'コメントから値を抽出する正規表現。キャプチャグループ1が登録値になります',
        },
      },
    },
    gameOutputs: {
      GouseiSuika: {
        gouseisuika_points: '得点',
        gouseisuika_symbol: 'モード名(ランキングの記号)',
        gouseisuika_message: '結果のメッセージ',
      },
    },
    scenarioStepKind: {
      message: {
        label: 'メッセージ',
        description: 'おみくじBOTに表示するテキスト',
      },
      post: {
        label: 'わんコメ投稿',
        description: '表示せず、わんコメへの投稿・読み上げだけを行います',
      },
      sound: {
        label: 'サウンド',
        description: 'シナリオ実行時に再生する効果音',
      },
      wordParty: {
        label: 'WordParty',
        description: 'わんコメの WordParty 演出を呼び出します',
      },
      variable: {
        label: '評価ブロック',
        description: '変数の代入・計算・スクリプト評価を実行',
      },
      gameScript: {
        label: 'スクリプト',
        description: 'スクリプトやミニゲームを呼び出す',
      },
      scenarioCall: {
        label: 'シナリオ',
        description: '登録済みのシナリオを呼び出す',
      },
    },
    omikujiItemKind: {
      scenario: {
        label: 'シナリオ実行',
      },
      control: {
        label: '処理を制御する',
      },
    },
    omikujiControlCommand: {
      return: {
        label: '処理を終了する(return)',
        description: 'シナリオを実行せず、このイベントの処理を終了',
      },
      continue: {
        label: '次のみくじ箱へ進む(continue)',
        description: 'シナリオを実行せず、次のみくじ箱へ進む',
      },
    },
    sound: {
      cute: 'ぽよん',
      bubble: 'ポコン',
      twinkle: 'キラキラ',
      bounce: 'ボヨン',
      jingle: 'ジングル',
      collect: '取得音',
      cash: 'お金チャリン',
      notification: '通知音',
      news: 'ニュース風',
      decision: '決定音',
      transition: 'トランジション',
      congrats: 'お祝い',
      fanfare: 'ファンファーレ',
      carnival: 'カーニバル',
      baseball: 'レベルアップ',
      warn: 'ブレーキ',
      cancel: 'キャンセル',
      negative: 'ざんねん',
      fail: '失敗',
      explosion: '爆発',
    },
  },
} as const
