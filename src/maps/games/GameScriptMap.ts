// src/maps/games/GameScriptMap.ts
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import type { GameScriptKey } from '@/types/OmikujiData'

/**
 * ゲームスクリプトのアイコン
 *
 * 他の Map と違い、最初は空で、各スクリプトの definition.ts が registerGameScriptIcons で登録する。
 * ビルドによってゲームスクリプトを外せる(含めない)仕様のため、ここに静的に書かない。
 * 登録漏れは checkRegistration が検出する。
 * label は src/i18n/editor/ja/maps/ScenarioMapMessages.ts にあります
 */
export const gameIcons: Partial<Record<GameScriptKey, LucideIconName>> = {}

export const registerGameScriptIcons = (icons: Partial<Record<GameScriptKey, LucideIconName>>) =>
  Object.assign(gameIcons, icons)
