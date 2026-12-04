<!-- src/console/control/UsersConsole/components/UserTable.vue -->
<template>
  <p v-if="users.length === 0" class="py-8 text-center opacity-60">{{ usersMessages.table.noMatch }}</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-sm">
      <thead>
        <tr>
          <th class="w-10" />
          <th>{{ usersMessages.table.user }}</th>
          <th v-if="teams.length > 0">{{ usersMessages.table.team }}</th>
          <th class="text-right">{{ usersMessages.table.score }}</th>
          <th class="w-10" />
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.userId" class="hover:bg-base-200">
          <!-- ピン留め (ピン留めしたユーザーは、常に先頭) -->
          <td>
            <div
              class="tooltip tooltip-top"
              :data-tip="user.pinned ? usersMessages.table.pinOff : usersMessages.table.pinOn"
            >
              <button
                class="btn btn-ghost btn-xs btn-square"
                :class="user.pinned ? 'text-primary' : 'opacity-30'"
                :aria-label="user.pinned ? usersMessages.table.pinOff : usersMessages.table.pinOn"
                @click="emit('setPinned', user.userId, !user.pinned)"
              >
                📌
              </button>
            </div>
          </td>

          <!-- ユーザー -->
          <td>
            <div class="flex items-center gap-2">
              <!-- ユーザーアイコン -->
              <img v-if="user.profileImage" :src="user.profileImage" alt="" class="h-6 w-6 rounded-full object-cover" />
              <span v-else class="flex h-6 w-6 items-center justify-center rounded-full bg-base-300 text-xs">
                {{ user.userName.slice(0, 1) }}
              </span>

              <!-- 名前 -->
              <span class="truncate">{{ user.userName }}</span>
              <span
                v-for="badge in user.platformBadges"
                :key="badge.url + badge.label"
                class="inline-flex shrink-0"
                :title="badge.label"
              >
                <img :src="badge.url" alt="" class="h-6 w-6 object-contain" />
              </span>

              <!-- 二つ名 -->
              <span
                v-if="user.title"
                class="badge badge-primary badge-outline badge-xs max-w-32 shrink-0 truncate"
                :title="user.title"
              >
                {{ user.title }}
              </span>

              <!-- バッジ -->
              <span
                v-for="badge in user.badges"
                :key="'app:' + badge.url + badge.label"
                class="inline-flex shrink-0"
                :title="badge.label"
              >
                <img :src="badge.url" alt="" class="h-4 w-4 object-contain" />
              </span>

              <!-- 編集ボタン -->
              <button
                class="btn btn-ghost btn-xs btn-square"
                :aria-label="usersMessages.table.edit"
                :title="usersMessages.table.edit"
                @click="emit('edit', user.userId)"
              >
                <Pencil class="h-3 w-3" />
              </button>

              <span v-if="platformAccessLabel(user.platformAccessLevel)" class="badge badge-outline badge-xs shrink-0">
                {{ platformAccessLabel(user.platformAccessLevel) }}
              </span>
              <span v-if="user.isManual" class="badge badge-outline badge-sm">{{ usersMessages.table.manual }}</span>
              <template v-else>
                <span class="text-xs opacity-50">
                  {{ usersMessages.table.commentCount(user.commentCount, user.streamCommentCount) }}
                </span>
                <span v-if="user.giftPrice > 0" class="text-xs opacity-50">
                  {{ usersMessages.table.giftPrice(formatNumber(user.giftPrice)) }}
                </span>
              </template>
            </div>
          </td>

          <!-- チーム (チーム区分なしのときは列ごと隠す) -->
          <td v-if="teams.length > 0">
            <div class="flex items-center gap-1.5" role="group" :aria-label="usersMessages.table.teamSelect">
              <button
                type="button"
                class="h-6 w-6 shrink-0 rounded-full border border-dashed border-base-content/40"
                :class="{ 'ring-2 ring-primary ring-offset-1': user.team === null }"
                :aria-label="usersMessages.table.teamNone"
                :aria-pressed="user.team === null"
                :title="usersMessages.table.teamNone"
                @click="emit('setTeam', user.userId, null)"
              />
              <button
                v-for="team in teamsOf(user)"
                :key="team"
                type="button"
                class="h-6 w-6 shrink-0 rounded-full border border-transparent"
                :class="[TEAM_STYLE[team].solid, { 'ring-2 ring-primary ring-offset-1': user.team === team }]"
                :aria-label="teamLabel(team)"
                :aria-pressed="user.team === team"
                :title="teamLabel(team)"
                @click="emit('setTeam', user.userId, team)"
              />
            </div>
          </td>

          <!-- 得点 -->
          <td>
            <div class="flex items-center justify-end gap-1">
              <button class="btn btn-xs btn-neutral" @click="emit('addScore', user.userId, -step)">−{{ step }}</button>
              <input
                type="number"
                class="input input-xs input-bordered w-20 text-right font-mono"
                :value="user.score"
                @change="onScore(user, $event)"
              />
              <button class="btn btn-xs btn-primary" @click="emit('addScore', user.userId, step)">+{{ step }}</button>
            </div>
          </td>

          <!-- 削除 (手動ユーザーのみ) -->
          <td>
            <div class="flex items-center gap-1">
              <div v-if="user.isManual" class="tooltip tooltip-top" :data-tip="usersMessages.table.remove">
                <button
                  class="btn btn-ghost btn-xs btn-square"
                  :aria-label="usersMessages.table.remove"
                  @click="confirmRemove(user)"
                >
                  <X class="w-3 h-3" />
                </button>
              </div>
            </div>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import type { UserListItemType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserAccessLevelType } from '@/types/OmikenComment'
  import { dialog } from '@/common/Dialog/dialogState'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { TEAM_STYLE } from '../scripts/usersConsole'
  import { Pencil, X } from '@lucide/vue'

  const props = defineProps<{
    users: UserListItemType[]
    teams: readonly DaisyUIColorType[]
    teamLabel: (team: DaisyUIColorType) => string
    /** 得点ボタン (−/+) で加減する点 */
    step: number
  }>()

  const emit = defineEmits<{
    addScore: [userId: string, delta: number]
    setScore: [userId: string, score: number]
    setTeam: [userId: string, team: DaisyUIColorType | null]
    setPinned: [userId: string, pinned: boolean]
    remove: [userId: string]
    edit: [userId: string]
  }>()

  const platformAccessLabel = (level: UserAccessLevelType): string | null => {
    switch (level) {
      case 'owner':
        return usersMessages.table.owner
      case 'moderator':
        return usersMessages.table.moderator
      case 'member':
        return usersMessages.table.member
      default:
        return null
    }
  }

  // 使っていないチームに割り当て済みのユーザーは、そのチームのボタンも出す (割り当てが見えなくならないように)
  const teamsOf = (user: UserListItemType): readonly DaisyUIColorType[] =>
    user.team !== null && !props.teams.includes(user.team) ? [...props.teams, user.team] : props.teams

  const numberOf = (event: Event): number | null => {
    const value = (event.target as HTMLInputElement).value
    return value.trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : null
  }

  const onScore = (user: UserListItemType, event: Event) => {
    const score = numberOf(event)
    if (score === null)
      (event.target as HTMLInputElement).value = String(user.score) // 空や不正な値は、元に戻す
    else if (score !== user.score) emit('setScore', user.userId, score)
  }

  const confirmRemove = async (user: UserListItemType) => {
    const confirmed = await dialog.confirmDelete({
      title: usersMessages.confirm.removeTitle(user.userName),
      text: usersMessages.confirm.removeText,
    })
    if (confirmed) emit('remove', user.userId)
  }
</script>
