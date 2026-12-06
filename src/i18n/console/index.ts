// src/i18n/console/index.ts
// 言語別辞書 × 機能別名前空間。ファイルを足したらここへ登録する(ja / en の両方)
import { common as jaCommon } from './ja/common'
import { shell as jaShell } from './ja/shell'
import { eventPads as jaEventPads } from './ja/eventPads'
import { gameLog as jaGameLog } from './ja/gameLog'
import { usersConsole as jaUsersConsole } from './ja/usersConsole'
import { scoreRecords as jaScoreRecords } from './ja/scoreRecords'
import { common as enCommon } from './en/common'
import { shell as enShell } from './en/shell'
import { eventPads as enEventPads } from './en/eventPads'
import { gameLog as enGameLog } from './en/gameLog'
import { usersConsole as enUsersConsole } from './en/usersConsole'
import { scoreRecords as enScoreRecords } from './en/scoreRecords'

export const messages = {
  ja: {
    common: jaCommon,
    shell: jaShell,
    eventPads: jaEventPads,
    gameLog: jaGameLog,
    usersConsole: jaUsersConsole,
    scoreRecords: jaScoreRecords,
  },
  en: {
    common: enCommon,
    shell: enShell,
    eventPads: enEventPads,
    gameLog: enGameLog,
    usersConsole: enUsersConsole,
    scoreRecords: enScoreRecords,
  },
}
