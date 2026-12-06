// packages/index.ts

// ビルドするパッケージの一覧。不要なものはコメントアウトして絞る

/* eslint-disable @typescript-eslint/no-unused-vars */

import StrawberryChocolate from './StrawberryChocolate/build'

import GouseiSuika from './GouseiSuika/build'

import HondaJanken from './HondaJanken/build'

import UserScore from './UserScore/build'

export default [
  StrawberryChocolate, // コアプロジェクト

  UserScore,

  // GouseiSuika,

  // HondaJanken,

]
