// src/common/MockUser/comments/commentThemes.ts
import type { LocaleType } from '@/types/OmikujiData'

type LocalizedComments = Record<LocaleType, readonly string[]>

export type CommentTheme = {
  label: string
  comments: LocalizedComments
}

export const COMMON_COMMENTS: LocalizedComments = {
  ja: [
    'こんにちはー！',
    'お疲れさまです！',
    'おはよー',
    'おはようございます',
    'こんばんはー',
    'ナイス！',
    '草',
    'ｗｗｗ',
    'わかる〜',
    '初見です！',
    '8888888',
  ],
  en: [
    'Hello!',
    'Thanks for the stream!',
    'Good morning!',
    'Good evening!',
    'Nice!',
    'LOL',
    'I agree!',
    'First time here!',
    '8888888',
  ],
}

export const COMMENT_THEMES = {
  chat: {
    label: '雑談',
    comments: {
      ja: [
        'そうなんですね',
        'それな',
        '大草原',
        'GG',
        'へぇー知らなかった',
        '今日も来ました',
        'ゆっくり聞いてます',
        'ラジオ感覚で聞いてる',
        '最近寒くなってきましたね',
        'お昼ご飯食べました？',
        'それ私もあります！',
        '仕事終わりに来ました〜',
        'また明日も来ます',
        'ちょっと聞いてほしいんだけど',
      ],
      en: [
        'I see!',
        'Exactly!',
        'That is hilarious',
        'GG',
        'I did not know that',
        'Here again today!',
        'Just relaxing and listening',
        'Feels like a radio show',
        'It has been getting cold lately',
        'Have you had lunch?',
        'That happens to me too!',
        'Just got off work',
        'See you again tomorrow',
        'I have something to tell you',
      ],
    },
  },
  cooking: {
    label: '料理',
    comments: {
      ja: [
        '美味しそう！',
        'お腹空いてきた',
        '飯テロだ…',
        '味付けはどれくらいですか？',
        '火加減教えてください',
        '今日の晩ごはん決まりました',
        '調味料は何を使ってますか？',
        '包丁さばきすごい',
        'レシピ後で見返したい',
        'それ家でも作れそう',
        '焦げてない？ｗ',
        '出来上がり楽しみ',
        'ご飯が進むやつ',
        'いい匂いしてきそう',
      ],
      en: [
        'That looks delicious!',
        'Now I am hungry',
        'Food temptation!',
        'How much seasoning do you use?',
        'What heat setting is that?',
        'I know what I am having for dinner',
        'What seasonings are you using?',
        'Great knife skills!',
        'I want to check this recipe later',
        'I could make that at home',
        'Is it burning? lol',
        'Cannot wait to see the result',
        'That would go great with rice',
        'I bet it smells amazing',
      ],
    },
  },
  game: {
    label: 'ゲーム',
    comments: {
      ja: [
        'ナイスプレイ！',
        'うまっ',
        'そこ右です！',
        'ああー惜しい',
        '今のどうやったの？',
        'ドンマイ！',
        'ガチャ引こう',
        'リセマラ何回目ですか？',
        'ボス強すぎない？',
        'その装備いいね',
        'GG！',
        '逆転きた！',
        'ラグくない？',
        '初見プレイ？',
        '一撃で草',
      ],
      en: [
        'Nice play!',
        'You are good!',
        'Go right there!',
        'So close!',
        'How did you do that?',
        'Never mind!',
        'Time to pull!',
        'How many rerolls so far?',
        'Is this boss not too strong?',
        'Nice gear!',
        'GG!',
        'What a comeback!',
        'Is it lagging?',
        'First playthrough?',
        'One-shot, lol',
      ],
    },
  },
  music: {
    label: '歌・音楽',
    comments: {
      ja: [
        '歌うまい！',
        'いい声…',
        'リクエストしてもいいですか？',
        'この曲好き',
        '鳥肌立った',
        'アンコール！',
        '懐かしい〜',
        'ギターかっこいい',
        '泣きそう',
        'もう一回聴きたい',
        '高音きれい',
        '次の曲も楽しみ',
        'サビで盛り上がった',
      ],
      en: [
        'Great singing!',
        'What a lovely voice',
        'Can I request a song?',
        'I love this song',
        'I got chills',
        'One more song!',
        'This brings back memories',
        'Cool guitar!',
        'Almost made me cry',
        'I want to hear it again',
        'Beautiful high notes',
        'Looking forward to the next song',
        'The chorus was amazing',
      ],
    },
  },
  craft: {
    label: 'お絵描き・作業',
    comments: {
      ja: [
        '線きれい',
        '色使いが好き',
        'どうやって描いてるの？',
        'ブラシ何使ってますか？',
        '塗りが丁寧',
        '完成が楽しみ',
        '作業用BGMにしてます',
        'レイヤー構成気になる',
        'すごい集中力',
        '背景も描くの？',
        'タイムラプス見たい',
        'キャラかわいい',
      ],
      en: [
        'Clean lines!',
        'I love the colors',
        'How do you draw that?',
        'What brush are you using?',
        'Beautiful coloring',
        'Cannot wait to see the finished work',
        'Using this as my work BGM',
        'Curious about your layers',
        'Amazing concentration',
        'Are you drawing the background too?',
        'I would love to see a timelapse',
        'Cute character!',
      ],
    },
  },
} as const satisfies Record<string, CommentTheme>

export type CommentThemeKey = keyof typeof COMMENT_THEMES
export type CommentThemeOrAll = CommentThemeKey | 'all'
export const COMMENT_THEME_KEYS = Object.keys(COMMENT_THEMES) as CommentThemeKey[]
const COMMON_RATE = 0.25
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]

export function pickTestComment(
  theme: CommentThemeOrAll,
  customComments?: readonly string[],
  locale: LocaleType = 'ja'
): string {
  if (customComments && customComments.length > 0) return pick(customComments)
  if (Math.random() < COMMON_RATE) return pick(COMMON_COMMENTS[locale] ?? COMMON_COMMENTS.ja)
  const allComments = COMMENT_THEME_KEYS.flatMap(
    (key) => COMMENT_THEMES[key].comments[locale] ?? COMMENT_THEMES[key].comments.ja
  )
  if (theme === 'all') return pick(allComments)
  return pick(COMMENT_THEMES[theme].comments[locale] ?? COMMENT_THEMES[theme].comments.ja)
}
