// src/maps/games/GameScriptMap.ts
import { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import { GameScriptKey } from '@/types/OmikujiData'

const DOCS = 'https://github.com/Pintocuru/OmikujiBot-Docs'
const MAIN = `${DOCS}/blob/main`
const RAW = `${DOCS}/raw/main`

/**
 * ゲームスクリプトのアイコン(各スクリプトの definition.ts が登録する)
 * label は src/i18n/editor/maps/ScenarioMapMessages.ts にあります
 */
export const gameIcons: Partial<Record<GameScriptKey, LucideIconName>> = {}

/**
 * ゲームスクリプトのリンク情報(各スクリプトの definition.ts が登録する)
 */
export const gameLinksMap: Partial<Record<GameScriptKey, { url: string; banner: string }>> = {}

/** 解説ページとバナー画像の URL を作る(Docs リポジトリ内のパスを渡す) */
export const docsLink = (docPath: string, bannerPath: string) => ({
  url: `${MAIN}/${docPath}`,
  banner: `${RAW}/${bannerPath}`,
})

export const registerGameScriptMetadata = (
  icons: Partial<Record<GameScriptKey, LucideIconName>>,
  links: Partial<Record<GameScriptKey, { url: string; banner: string }>>
) => {
  Object.assign(gameIcons, icons)
  Object.assign(gameLinksMap, links)
}
