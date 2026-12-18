// packages/index.ts
// ビルドするパッケージの一覧。不要なものはコメントアウトして絞る
/* eslint-disable @typescript-eslint/no-unused-vars */
import StrawberryChocolate from './StrawberryChocolate/build'
import GouseiSuika from './GouseiSuika/build'
import HondaJanken from './HondaJanken/build'
import UserBoardRanking from './UserBoardRanking/build'
import UserScore from './UserScore/build'
import ShoshunOmikuji from './ShoshunOmikuji/build'

export default [
  // StrawberryChocolate, // コアプロジェクト
  // UserBoardRanking,
  // UserScore,
  // GouseiSuika,
  // HondaJanken,
  ShoshunOmikuji,
]
