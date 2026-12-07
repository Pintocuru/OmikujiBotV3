<!-- src/console/control/UsersConsole/components/UserRow.vue -->
<template>
  <tr class="hover:bg-base-200" :class="isWinner ? 'bg-warning/10' : ''">
    <td>
      <div
        class="tooltip tooltip-right"
        :data-tip="user.pinned ? t('usersConsole.table.pinOff') : t('usersConsole.table.pinOn')"
      >
        <button
          class="btn btn-ghost btn-xs btn-square"
          :class="user.pinned ? 'text-primary' : 'opacity-30'"
          :aria-label="user.pinned ? t('usersConsole.table.pinOff') : t('usersConsole.table.pinOn')"
          @click="emit('setPinned', user.userId, !user.pinned)"
        >
          📌
        </button>
      </div>
    </td>
    <td>
      <div class="flex items-center gap-2">
        <UserIcon :src="user.profileImage" :userName="user.userName" />

        <!-- 二つ名 -->
        <span v-if="user.title" class="badge badge-primary badge-xs max-w-32 shrink-0 truncate" :title="user.title">
          {{ user.title }}
        </span>

        <!-- 名前 -->
        <span class="truncate">{{ user.userName }}</span>
        <span
          v-for="badge in user.platformBadges"
          :key="badge.url + badge.label"
          class="inline-flex shrink-0"
          :title="badge.label"
          ><img :src="badge.url" alt="" class="h-4 w-4 object-contain"
        /></span>

        <!-- ユーザーバッジ -->
        <span
          v-for="badge in user.badges"
          :key="'app:' + badge.url + badge.label"
          class="inline-flex shrink-0"
          :title="badge.label"
        >
          <img :src="badge.url" alt="" class="h-6 w-6 object-contain" />
        </span>

        <!-- 汎用タグ (空のときは何も出さない) -->
        <span
          v-for="tag in userTagEntries(user.tags)"
          :key="tag.key"
          class="badge badge-outline badge-xs max-w-40 shrink-0 truncate"
          :title="`${tag.key}: ${tag.value}`"
        >
          {{ tag.key }}: {{ tag.value }}
        </span>

        <!-- 二つ名・バッジ・タグ編集 -->
        <button
          class="btn btn-ghost btn-xs btn-square"
          :aria-label="t('usersConsole.table.edit')"
          :title="t('usersConsole.table.edit')"
          @click="emit('edit', user.userId)"
        >
          <Pencil class="h-3 w-3" />
        </button>

        <!-- 優勝ボタン: 常に有効。同じユーザーをもう一度押すと解除 (トグル) -->
        <button
          v-if="winnerEnabled"
          class="btn btn-ghost btn-xs btn-square"
          :class="isWinner ? 'text-warning' : 'opacity-30'"
          :aria-pressed="isWinner"
          :aria-label="winnerButtonLabel"
          :title="winnerButtonLabel"
          @click="emit('declareUserWinner', user.userId)"
        >
          <Trophy class="h-3 w-3" />
        </button>

        <!-- tc / ギフト -->
        <span v-if="platformAccessLabel(user.platformAccessLevel)" class="badge badge-outline badge-xs shrink-0">
          {{ platformAccessLabel(user.platformAccessLevel) }}
        </span>
        <span v-if="user.isManual" class="badge badge-outline badge-sm" :title="t('usersConsole.table.manual')">
          <Hand class="h-3 w-3" />
        </span>
        <template v-else>
          <span class="text-xs opacity-50">{{ commentLabel(user) }}</span>
          <span v-if="user.giftPrice > 0" class="text-xs opacity-50">{{ giftLabel(user) }}</span>
        </template>
      </div>
    </td>

    <!-- チームカラー -->
    <td v-if="teams.length > 0">
      <div class="flex items-center gap-0.5" role="group" :aria-label="t('usersConsole.table.teamSelect')">
        <button
          type="button"
          class="h-5 w-5 shrink-0 rounded-full border border-dashed border-base-content/40"
          :class="{ 'ring-2': user.team === null }"
          :aria-label="t('usersConsole.table.teamNone')"
          :aria-pressed="user.team === null"
          :title="t('usersConsole.table.teamNone')"
          @click="emit('setTeam', user.userId, null)"
        />
        <button
          v-for="team in teamsOf(user)"
          :key="team"
          type="button"
          class="h-5 w-5 shrink-0 rounded-full border border-transparent"
          :class="[TEAM_STYLE[team].solid, { 'ring-2 ring-offset-2': user.team === team }]"
          :aria-label="teamLabel(team)"
          :aria-pressed="user.team === team"
          :title="teamLabel(team)"
          @click="emit('setTeam', user.userId, team)"
        />
      </div>
    </td>

    <!-- 得点 -->
    <td>
      <div class="flex items-center justify-end gap-0.5">
        <button class="btn btn-xs btn-neutral" @click="emit('addScore', user.userId, -10)">−10</button>
        <button class="btn btn-xs btn-neutral" @click="emit('addScore', user.userId, -1)">−1</button>
        <input
          type="number"
          class="input input-xs input-bordered w-20 text-right font-mono"
          :value="user.score"
          @change="onScore"
        />
        <button class="btn btn-xs btn-primary" @click="emit('addScore', user.userId, 1)">+1</button>
        <button class="btn btn-xs btn-primary" @click="emit('addScore', user.userId, 10)">+10</button>
      </div>
    </td>
    <td>
      <div v-if="user.isManual" class="tooltip tooltip-top" :data-tip="t('usersConsole.table.remove')">
        <button
          class="btn btn-ghost btn-xs btn-square"
          :aria-label="t('usersConsole.table.remove')"
          @click="confirmRemove"
        >
          <X class="w-3 h-3" />
        </button>
      </div>
    </td>
  </tr>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { UserListItemType, WinnerType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserAccessLevelType } from '@/types/OmikenComment'
  import { dialog } from '@/common/Dialog/dialogState'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import { computed } from 'vue'
  import { isWinnerUser, parseScoreInput, TEAM_STYLE } from '../scripts/usersConsole'
  import { userTagEntries } from '../scripts/userTags'
  import { Hand, Pencil, Trophy, X } from '@lucide/vue'

  const { t } = useI18n()

  const props = withDefaults(
    defineProps<{
      user: UserListItemType
      teams: readonly DaisyUIColorType[]
      teamLabel: (team: DaisyUIColorType) => string
      winner?: WinnerType | null
      winnerEnabled?: boolean
    }>(),
    { winner: null, winnerEnabled: false }
  )

  const emit = defineEmits<{
    addScore: [userId: string, delta: number]
    setScore: [userId: string, score: number]
    setTeam: [userId: string, team: DaisyUIColorType | null]
    setPinned: [userId: string, pinned: boolean]
    declareUserWinner: [userId: string]
    remove: [userId: string]
    edit: [userId: string]
  }>()

  // ユーザー名の横に出すので、コメント数 (総数と、この配信での増え分) とギフト金額は、絵文字で示して単位を付けない
  const commentLabel = (user: UserListItemType): string =>
    `💬${user.commentCount}${user.streamCommentCount > 0 ? `(+${user.streamCommentCount})` : ''}`
  const giftLabel = (user: UserListItemType): string => `🎁 ${formatNumber(user.giftPrice)}`
  const platformAccessLabel = (level: UserAccessLevelType): string | null => {
    switch (level) {
      case 'owner':
        return t('usersConsole.table.owner')
      case 'moderator':
        return t('usersConsole.table.moderator')
      case 'member':
        return t('usersConsole.table.member')
      default:
        return null
    }
  }

  const teamsOf = (user: UserListItemType): readonly DaisyUIColorType[] =>
    user.team !== null && !props.teams.includes(user.team) ? [...props.teams, user.team] : props.teams

  const isWinner = computed(() => isWinnerUser(props.winner ?? null, props.user.userId))
  const winnerButtonLabel = computed(() =>
    isWinner.value ? t('usersConsole.winner.undeclareUser') : t('usersConsole.winner.declareUser')
  )

  const onScore = (event: Event) => {
    const input = event.target as HTMLInputElement
    const score = parseScoreInput(input.value)
    if (score === null) input.value = String(props.user.score)
    else if (score !== props.user.score) emit('setScore', props.user.userId, score)
  }

  const confirmRemove = async () => {
    const confirmed = await dialog.confirmDelete({
      title: t('usersConsole.confirm.removeTitle', { userName: props.user.userName }),
      text: t('usersConsole.confirm.removeText'),
    })
    if (confirmed) emit('remove', props.user.userId)
  }
</script>
