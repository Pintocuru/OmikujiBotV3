// packages/index.ts
// ビルドするパッケージの一覧。不要なものはコメントアウトして絞る
/* eslint-disable @typescript-eslint/no-unused-vars */
import OmikujiBot from './OmikujiBot/build'
import StrawberryChocolate from './StrawberryChocolate/build'
import GouseiSuika from './GouseiSuika/build'
import HondaJanken from './HondaJanken/build'

export default [
  OmikujiBot, // コアプロジェクト
  // StrawberryChocolate,
  // GouseiSuika,
  // HondaJanken,
]
