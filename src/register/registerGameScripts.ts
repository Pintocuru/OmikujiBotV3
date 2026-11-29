// src/register/registerGameScripts.ts
import { registerGameScriptDefinitions } from '@/register/defineGameScript'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'
import { commentBotGame } from '@/games/scripts/tool/CommentBot/definition'

/** ゲームスクリプトの登録(loader・meta・アイコン・リンクを定義から一括で登録する) */
export const registerAllGameScripts = () => registerGameScriptDefinitions([gouseiSuikaGame, commentBotGame])
