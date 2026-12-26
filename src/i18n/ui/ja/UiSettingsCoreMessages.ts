// src/i18n/ui/ja/UiSettingsCoreMessages.ts
// UI 設定の翻訳: common / characterStage / slots
export const uiSettingsCore = {
  uiSettings: {
    common: {
      characterSlots: { summary: '設定済み {count} / {total}', edit: '設定', close: '閉じる' },
      color: {
        label: 'カラー設定',
      },
      enterMotion: {
        label: '登場モーション',
      },
      leaveMotion: {
        label: '退場モーション',
      },
      displayStyle: {
        label: '表示スタイル',
      },
      unregistered: '未登録: {id}',
      resetToDefault: '既定に戻す',
      defaultOption: '(既定: {value})',
      defaultOnly: '(既定)',
      sameAsEnterMotion: '登場と同じ',
      motionCategories: {
        slide: 'スライド系',
        flip: '回転・フリップ系',
        zoom: '拡大系',
        bounce: '弾む系',
        sway: '揺れ系',
        rotate: '回転系',
        effect: '演出系',
        other: 'その他',
      },
      loadError: {
        unregistered: '未登録の表示タイプ: {id}',
        loadFailed: '表示タイプ「{id}」の読み込みに失敗しました',
      },
      buildMismatch: {
        title: 'データが不一致です',
        message: 'このデータは、このビルドで未対応の機能({details})を含んでいます。対応するビルドで開いてください',
        missing: 'このビルドでは、このデータの表示に必要な機能を読み込めませんでした',
        types: {
          ui: 'UI: {key}',
          layout: 'レイアウト: {key}',
          gameScript: 'ゲームスクリプト: {key}',
        },
        separator: '、',
        from: {
          settings: 'UI設定',
          layout: 'レイアウト設定',
          messageStep: 'シナリオ「{scenario}」のメッセージ',
          gameScriptStep: 'シナリオ「{scenario}」のゲームスクリプト',
          more: '他{count}件',
          wrap: '({details})',
        },
        devOpenTitle: '開発版のため未対応データを開きました',
        layoutRepairedTitle: 'レイアウトを既定に戻しました',
        layoutRepaired:
          '未対応レイアウト「{from}」を「{to}」へ置き換えて開きました。レイアウトを選び直して保存してください',
      },
    },
    userBoard: {
      previewTeamCount: {
        label: 'プレビュー用チーム数',
        zeroNote: 'コンソールのチーム数が0(チーム区分なし)のため、本番ではチーム表示は出ません',
      },
      character: {
        title: 'チームキャラクター設定',
        label: 'チーム{n}のキャラクター',
      },
    },
    characterStage: {
      noSettings: {
        line1: 'シナリオで個別に編集するものです。',
        line2: '設定できる項目がありません。',
      },
      preview: {
        noImageCharacter: '画像のあるキャラクターがありません',
        spawn: '登場',
        hideAll: '消す',
      },
      slots: {
        hint: '空欄の項目は既定値が使われます',
        secondsUnit: '秒(0 は無期限)',
        anchorHint: '位置X・Yに置く、キャラ画像上の点',
        scaleUnit: '倍(実寸 {px}px)',
        durationUnit: '秒(小さいほど速い)',
        clearYes: '消す',
        clearNo: '消さない',
        axisX: {
          label: '位置X',
          description: '0〜100(%)。左端が 0。違う値ならランダム',
        },
        axisY: {
          label: '位置Y',
          description: '0〜100(%)。上端が 0。違う値ならランダム',
        },
        anchors: {
          topLeft: '左上',
          top: '上中央',
          topRight: '右上',
          left: '左中央',
          center: '中央',
          right: '右中央',
          bottomLeft: '左下',
          bottom: '下中央',
          bottomRight: '右下',
        },
      },
    },
    slots: {
      userComment: {
        reply: {
          title: '返信文',
          description: '元のコメントに対するBOTの返信',
        },
      },
      gameRanking: {
        gameKey: {
          title: 'ゲームキー',
          description: 'ゲームの認識キー(任意)',
        },
        listName: {
          title: 'ユーザー名',
          description: '表示名。空なら user.userName を使う',
        },
        symbol: {
          title: 'シンボル',
          description: 'ユーザー名の右側につく記号',
        },
        scoreText: {
          title: '得点(文字)',
          description: '表示用の得点',
        },
        score: {
          title: '得点(数値)',
          description: '並び順を決める(表示しない)',
        },
      },
      kujibikiPanel: {
        result: {
          title: '結果',
          description: '運勢などの見出し(例: 大吉)',
        },
        detail: {
          title: '解説',
          description: '結果の解説文',
        },
        subResult: {
          title: 'サブ見出し',
          description: '例: 恋愛(空ならサブ全体を表示しない)',
        },
        subDetail: {
          title: 'サブ解説',
          description: '例: 神様の後押しで愛が深まる',
        },
        score: {
          title: '得点',
          description: '例: 8 大きいほど良い運勢。空白可。',
        },
      },
      characterStage: {
        seconds: {
          title: '表示秒数',
        },
        scale: {
          title: 'サイズ倍率',
        },
        enterMotion: {
          title: '登場モーション',
        },
        leaveMotion: {
          title: '退場モーション',
        },
        clearPrevious: {
          title: '前の表示を消す',
        },
        motionDuration: {
          title: 'アニメーション速度',
        },
        anchor: {
          title: '基準点',
        },
      },
    },
  },
} as const
