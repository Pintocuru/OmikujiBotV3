// src/common/MockBot/BotMessagePresetsJa.ts
// Bot投稿文のダミー文言(ja)。commentThemes と同じ common 定数直持ちで、i18n キーは使わない。
// 本番の CommentBot(games/scripts/tool/CommentBot) とは別のプリセットなので、
// ここを変更しても本番投稿には影響しない。

/** omikuji: おみくじ結果(KujibikiPanel の slots に入れる構造化文言) */
export const OMIKUJI_PRESETS_JA = [
  // KujibikiPanelPreview の i18n samples(s1〜s6)から移設
  { result: '大吉', detail: '運気は上昇の一途。思い切った行動が吉と出るでしょう。' },
  { result: '中吉', detail: '焦らず着実に進むことで道が開けます。' },
  { result: '小吉', detail: '小さな幸せを大切に。身近なところに喜びが隠れています。' },
  { result: '吉', detail: '今は種まきの時期。丁寧に取り組む姿勢が後の大きな実りへと繋がります。' },
  { result: '末吉', detail: '焦りは禁物。じっくりと準備を整えれば、必ず好転の兆しが訪れます。' },
  { result: '凶', detail: '今は嵐の前の静けさ。無理に動かず、内側を整える時期と捉えましょう。' },
  // 追加サンプル(s7以降)。subResult / subDetail は任意
  {
    result: '大吉',
    detail: '迷ったら好きなほうを選ぶ。今日の直感はよく当たる。',
    subResult: '今日の一言',
    subDetail: '準備といっても、深呼吸くらいでいい',
  },
  {
    result: '吉',
    detail: '誰かとの何気ない会話が、思わぬ形で運を運んでくる。',
    subResult: 'ラッキーアイテム',
    subDetail: '常連のあいさつ',
  },
] as const

/** greeting: 挨拶・発表などの定型投稿 */
export const GREETING_PRESETS_JA = [
  'こんばんは、配信はじめます。今日ものんびりやっていきます',
  'こんにちは！今日も見に来てくれてありがとう',
  'はじめましての方、こんにちは。初見さん大歓迎です',
  'おまたせしました、配信スタートです！',
  '準備ができたら告知します。今しばらくお待ちください',
  '今日はここまで。おつかれさまでした、また来てね',
  'ご視聴ありがとうございます。退席するときはご自由にどうぞ',
  'そろそろ休憩に入ります。少しだけ待っててね',
] as const
