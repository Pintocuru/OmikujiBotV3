<!-- src/console/control/UsersConsole/components/UsersActions.vue -->
<!-- 操作バー: ユーザーの追加 / 記録してリセット / その他の操作 (メニュー) -->
<!-- よく使う「記録してリセット」だけを出し、細かいリセットや一覧の消去はメニューにまとめる -->
<template>
  <div class="flex flex-wrap items-center gap-2 rounded-box bg-base-200 p-3">
    <!-- 手動でユーザーを追加 (コメントしない ROM 勢など) -->
    <UserPlus class="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
    <input
      v-model="newUserName"
      type="text"
      :maxlength="MANUAL_USER_NAME_MAX"
      :placeholder="usersMessages.actions.placeholder"
      :aria-label="usersMessages.actions.placeholder"
      class="input input-sm input-bordered w-56"
      @keydown.enter="onEnter($event, addUser)"
    />
    <button
      class="btn btn-sm btn-neutral btn-square"
      :disabled="newUserName.trim() === ''"
      :aria-label="usersMessages.common.add"
      :title="usersMessages.common.add"
      @click="addUser"
    >
      <Plus class="h-4 w-4" />
    </button>

    <div class="ml-auto flex items-center gap-2">
      <button class="btn btn-sm btn-primary" @click="emit('record')">
        {{ usersMessages.scoreRecord.button }}
      </button>

      <!-- その他の操作 -->
      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          class="btn btn-sm btn-ghost btn-square"
          :aria-label="usersMessages.actions.menu"
          :title="usersMessages.actions.menu"
        >
          <Ellipsis class="h-4 w-4" />
        </button>
        <ul tabindex="0" class="menu dropdown-content z-20 w-72 rounded-box bg-base-100 p-2 shadow-lg">
          <li class="menu-title">{{ usersMessages.resetScopes.title }}</li>
          <li>
            <button type="button" @click="run(() => confirmReset('score'))">
              {{ usersMessages.resetScopes.score }}
            </button>
          </li>
          <li>
            <button type="button" @click="run(() => confirmReset('management'))">
              {{ usersMessages.resetScopes.management }}
            </button>
          </li>
          <li>
            <button type="button" class="text-warning" @click="run(confirmAwardsReset)">
              {{ usersMessages.resetScopes.awards }}
            </button>
          </li>
          <li class="menu-title mt-1">{{ usersMessages.actions.listTitle }}</li>
          <li>
            <button type="button" class="text-warning" @click="run(confirmResetUsers)">
              {{ usersMessages.actions.reset }}
            </button>
          </li>
          <!-- 開発サーバー専用: 開発サーバーにはコメントが来ないので、空にしたあとはここからユーザーを増やす -->
          <li v-if="isDev">
            <button
              type="button"
              :disabled="addingMock"
              :title="usersDevMessages.mockTitle"
              @click="run(() => emit('addMock'))"
            >
              {{ usersDevMessages.mock }}
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { Ellipsis, Plus, UserPlus } from '@lucide/vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import { isDev } from '@/common/AppEnv'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { MANUAL_USER_NAME_MAX, type UserStatsResetScopeType } from '@/types/api'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { usersDevMessages } from '../maps/UsersDevMessageMap'

  defineProps<{ addingMock: boolean }>()
  const emit = defineEmits<{
    add: [userName: string]
    reset: [scope: UserStatsResetScopeType]
    resetUsers: []
    record: []
    addMock: []
  }>()

  const newUserName = ref('')

  const addUser = () => {
    const name = newUserName.value.trim()
    if (name === '') return
    newUserName.value = ''
    emit('add', name)
  }

  /** メニューの項目を選んだら、メニューを閉じてから実行する (フォーカスが外れると dropdown は閉じる) */
  const run = (action: () => void | Promise<void>) => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    void action()
  }

  const confirmReset = async (scope: 'score' | 'management') => {
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: usersMessages.resetScopes.confirmTitle,
      text: usersMessages.resetScopes.confirmText[scope],
      confirmLabel: usersMessages.resetScopes.confirmButton,
    })
    if (confirmed) emit('reset', scope)
  }

  // 二つ名・バッジは元に戻せないので、2回確認する
  const confirmAwardsReset = async () => {
    const first = await dialog.confirm({
      tone: 'warning',
      title: usersMessages.resetScopes.awardsFirstTitle,
      text: usersMessages.resetScopes.awardsFirstText,
      confirmLabel: usersMessages.resetScopes.nextButton,
    })
    if (!first) return

    const second = await dialog.confirm({
      tone: 'warning',
      title: usersMessages.resetScopes.awardsFinalTitle,
      text: usersMessages.resetScopes.awardsFinalText,
      confirmLabel: usersMessages.resetScopes.deleteButton,
    })
    if (second) emit('reset', 'awards')
  }

  const confirmResetUsers = async () => {
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: usersMessages.confirm.resetTitle,
      text: usersMessages.confirm.resetText,
      confirmLabel: usersMessages.confirm.resetButton,
    })
    if (confirmed) emit('resetUsers')
  }
</script>
