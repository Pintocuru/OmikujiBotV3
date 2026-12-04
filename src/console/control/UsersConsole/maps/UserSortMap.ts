// src/console/control/UsersConsole/maps/UserSortMap.ts
import type { UserSortKey } from '@/console/types'

export const userSortLabels: Record<UserSortKey, string> = {
  name: '名前順',
  team: 'チーム順',
  score: '得点順',
}
