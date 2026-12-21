<!-- src/console/control/UsersConsole/components/UserRow.vue -->
<template>
  <tr class="hover:bg-base-200" :class="[isWinner ? 'bg-warning/10' : '', hidden ? 'opacity-60' : '']">
    <td>
      <div
        class="tooltip tooltip-right"
        :data-tip="pinned ? t('usersConsole.table.pinOff') : t('usersConsole.table.pinOn')"
      >
        <button
          class="btn btn-ghost btn-xs btn-square"
          :class="pinned ? 'text-primary' : 'opacity-30'"
          :aria-label="pinned ? t('usersConsole.table.pinOff') : t('usersConsole.table.pinOn')"
          @click="emit('togglePin', user.userId)"
        >
          📌
        </button>
      </div>
    </td>
    <td class="min-w-0">
      <div class="flex min-w-0 items-center gap-2">
        <UserIcon :src="user.profileImage" :userName="user.userName" />

        <!-- 二つ名 -->
        <span v-if="user.title" class="badge badge-primary badge-xs max-w-32 shrink truncate" :title="user.title">
          {{ user.title }}
        </span>

        <!-- 名前 -->
        <span class="min-w-0 truncate" :title="user.userName">{{ user.userName }}</span>

        <!-- 権限アイコン (文字ラベルは出さない。メンバーはバッジ画像で示す) -->
        <Crown
          v-if="user.platformAccessLevel === 'owner'"
          class="h-4 w-4 shrink-0 text-warning"
          :aria-label="t('usersConsole.table.owner')"
          :title="t('usersConsole.table.owner')"
        />
        <Wrench
          v-else-if="user.platformAccessLevel === 'moderator'"
          class="h-4 w-4 shrink-0 text-info"
          :aria-label="t('usersConsole.table.moderator')"
          :title="t('usersConsole.table.moderator')"
        />

        <!-- バッジ (プラットフォーム由来 + アプリ付与。多いときは「+n」にまとめる) -->
        <span v-for="badge in visibleBadges" :key="badge.key" class="inline-flex shrink-0" :title="badge.label">
          <img
            v-if="!failedBadgeUrls.has(badge.url)"
            :src="badge.url"
            alt=""
            :class="badge.app ? 'h-6 w-6 object-contain' : 'h-4 w-4 object-contain'"
            @error="markBadgeFailed(badge.url)"
          />
          <span v-else class="badge badge-ghost badge-xs">{{ badge.label }}</span>
        </span>
        <span v-if="hiddenBadgeCount > 0" class="badge badge-ghost badge-xs shrink-0" :title="hiddenBadgeLabels">
          +{{ hiddenBadgeCount }}
        </span>

        <!-- 汎用タグ (空のときは何も出さない。多いときは「+n」にまとめる) -->
        <span
          v-for="tag in visibleTags"
          :key="tag.key"
          class="badge badge-outline badge-xs max-w-40 shrink truncate"
          :title="`${tag.key}: ${tag.value}`"
        >
          {{ tag.key }}: {{ tag.value }}
        </span>
        <span v-if="hiddenTagCount > 0" class="badge badge-ghost badge-xs shrink-0" :title="hiddenTagLabels">
          +{{ hiddenTagCount }}
        </span>

        <!-- 二つ名・バッジ・タグ編集 -->
        <button
          class="btn btn-ghost btn-xs btn-square shrink-0"
          :aria-label="t('usersConsole.table.edit')"
          :title="t('usersConsole.table.edit')"
          @click="emit('edit', user.userId)"
        >
          <Pencil class="h-3 w-3" />
        </button>

        <!-- コメント数 -->
        <span
          v-if="user.isManual"
          class="badge badge-outline badge-sm shrink-0"
          :title="t('usersConsole.table.manual')"
        >
          <Hand class="h-3 w-3" />
        </span>
        <span v-else class="shrink-0 text-xs opacity-50">{{ commentCountLabel(user) }}</span>
      </div>
    </td>

    <!-- チームカラー -->
    <td v-if="columns.team">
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
    <td v-if="columns.score">
      <div class="flex items-center justify-end gap-0.5">
        <button class="btn btn-xs btn-neutral" @click="emit('addScore', user.userId, -10)">−10</button>
        <button class="btn btn-xs btn-neutral" @click="emit('addScore', user.userId, -1)">−1</button>
        <input type="number" class="input input-xs w-20 text-right font-mono" :value="user.score" @change="onScore" />
        <button class="btn btn-xs btn-primary" @click="emit('addScore', user.userId, 1)">+1</button>
        <button class="btn btn-xs btn-primary" @click="emit('addScore', user.userId, 10)">+10</button>
      </div>
    </td>

    <!-- ギフト金額 -->
    <td v-if="columns.gift" class="text-right font-mono tabular-nums" :class="user.giftPrice === 0 ? 'opacity-40' : ''">
      {{ formatNumber(user.giftPrice) }}
    </td>

    <!-- 時刻 (相対表示。絶対時刻は title で確認できる) -->
    <td v-if="columns.time" class="whitespace-nowrap text-xs" :title="absoluteTime">{{ relativeLabel }}</td>

    <!-- 最新コメント -->
    <td v-if="columns.latestComment" class="min-w-0">
      <span v-if="user.lastComment" class="block truncate text-xs" :title="user.lastComment">
        {{ user.lastComment }}
      </span>
      <!-- 絵文字(<img>)だけのコメントは本文が空になる。コメント済みなら未コメント(—)と区別して表示する -->
      <span v-else-if="user.lastCommentAt > 0" class="text-xs opacity-40">{{ t('usersConsole.table.stampOnly') }}</span>
      <span v-else class="opacity-40">—</span>
    </td>

    <!-- 行の操作メニュー (優勝・隠す・削除) -->
    <td>
      <div class="dropdown dropdown-end" :class="menuTop ? 'dropdown-top' : ''">
        <button
          type="button"
          tabindex="0"
          class="btn btn-ghost btn-xs btn-square"
          :aria-label="t('usersConsole.table.menu')"
          :title="t('usersConsole.table.menu')"
        >
          <Ellipsis class="h-4 w-4" />
        </button>
        <ul tabindex="0" class="menu dropdown-content z-10 w-48 rounded-box bg-base-100 p-2 shadow">
          <li v-if="winnerEnabled">
            <button type="button" :aria-pressed="isWinner" @click="emit('declareUserWinner', user.userId)">
              <Trophy class="h-4 w-4" :class="isWinner ? 'text-warning' : ''" />
              {{ winnerButtonLabel }}
            </button>
          </li>
          <li>
            <button type="button" @click="emit('toggleHidden', user.userId)">
              <EyeOff v-if="!hidden" class="h-4 w-4" />
              <Eye v-else class="h-4 w-4" />
              {{ hidden ? t('usersConsole.table.show') : t('usersConsole.table.hide') }}
            </button>
          </li>
          <li v-if="user.isManual">
            <button type="button" class="text-error" @click="confirmRemove">
              <Trash2 class="h-4 w-4" />
              {{ t('usersConsole.table.remove') }}
            </button>
          </li>
        </ul>
      </div>
    </td>
  </tr>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { UserListItemType, WinnerType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserColumnKey } from '@/console/types'
  import { dialog } from '@/common/Dialog/dialogState'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import { computed, ref } from 'vue'
  import { commentCountLabel, isWinnerUser, parseScoreInput, relativeTimeOf, TEAM_STYLE } from '../scripts/usersConsole'
  import { userTagEntries } from '../scripts/userTags'
  import { Crown, Ellipsis, Eye, EyeOff, Hand, Pencil, Trash2, Trophy, Wrench } from '@lucide/vue'

  const { t } = useI18n()
  const { formatNumber, formatDateTime } = useConsoleFormat()

  const props = withDefaults(
    defineProps<{
      user: UserListItemType
      teams: readonly DaisyUIColorType[]
      teamLabel: (team: DaisyUIColorType) => string
      winner?: WinnerType | null
      winnerEnabled?: boolean
      pinned: boolean
      hidden: boolean
      columns: Record<UserColumnKey, boolean>
      now: number
      menuTop: boolean
    }>(),
    { winner: null, winnerEnabled: false }
  )

  const emit = defineEmits<{
    addScore: [userId: string, delta: number]
    setScore: [userId: string, score: number]
    setTeam: [userId: string, team: DaisyUIColorType | null]
    togglePin: [userId: string]
    toggleHidden: [userId: string]
    declareUserWinner: [userId: string]
    remove: [userId: string]
    edit: [userId: string]
  }>()

  // バッジとタグは、横スクロールの原因にならないよう表示数を切り、残りを「+n」にまとめる
  const MAX_VISIBLE_BADGES = 4
  const MAX_VISIBLE_TAGS = 3

  const allBadges = computed(() => [
    ...props.user.platformBadges
      .filter((badge) => badge.url)
      .map((badge) => ({ ...badge, app: false, key: `platform:${badge.url}:${badge.label}` })),
    ...props.user.badges
      .filter((badge) => badge.url)
      .map((badge) => ({ ...badge, app: true, key: `app:${badge.url}:${badge.label}` })),
  ])
  const visibleBadges = computed(() => allBadges.value.slice(0, MAX_VISIBLE_BADGES))
  const hiddenBadgeCount = computed(() => Math.max(0, allBadges.value.length - MAX_VISIBLE_BADGES))
  const hiddenBadgeLabels = computed(() =>
    allBadges.value
      .slice(MAX_VISIBLE_BADGES)
      .map((badge) => badge.label)
      .join(', ')
  )

  const failedBadgeUrls = ref<ReadonlySet<string>>(new Set())
  const markBadgeFailed = (url: string) => {
    failedBadgeUrls.value = new Set(failedBadgeUrls.value).add(url)
  }

  // 空文字のタグは「消した」扱いで表示しない(一括変更ではdeleteできず空文字にするため)
  const displayTags = computed(() => userTagEntries(props.user.tags).filter((tag) => tag.value !== ''))
  const visibleTags = computed(() => displayTags.value.slice(0, MAX_VISIBLE_TAGS))
  const hiddenTagCount = computed(() => Math.max(0, displayTags.value.length - MAX_VISIBLE_TAGS))
  const hiddenTagLabels = computed(() =>
    displayTags.value
      .slice(MAX_VISIBLE_TAGS)
      .map((tag) => `${tag.key}: ${tag.value}`)
      .join(', ')
  )

  const relativeLabel = computed(() => {
    if (props.user.lastCommentAt <= 0) return '—'
    const relative = relativeTimeOf(props.user.lastCommentAt, props.now)
    return relative.kind === 'justNow'
      ? t('usersConsole.table.relative.justNow')
      : t(`usersConsole.table.relative.${relative.kind}`, { value: relative.value })
  })
  const absoluteTime = computed(() => (props.user.lastCommentAt > 0 ? formatDateTime(props.user.lastCommentAt) : ''))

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
