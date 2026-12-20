// src/editor/parts/actionIcons.ts
// 共通アクション(common.actions.<action>)とアイコンの対応。IconButton と MenuDropdown で共有する
import type { commonMessages } from '@/i18n/editor/ja/common/CommonMessages'
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

export type CommonAction = keyof typeof commonMessages.common.actions

export const actionIcons: Partial<Record<CommonAction, LucideIconName>> = {
  add: 'Plus',
  addValue: 'Plus',
  delete: 'Trash2',
  duplicate: 'CopyPlus',
  copyJson: 'Copy',
  pasteJson: 'ClipboardPaste',
  open: 'ExternalLink',
  unlink: 'Unlink',
  stop: 'Square',
  drawTest: 'Dices',
  edit: 'Pencil',
  moveUp: 'ArrowUp',
  moveDown: 'ArrowDown',
  regenerate: 'RefreshCw',
  clear: 'Eraser',
}
