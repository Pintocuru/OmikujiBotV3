<!-- src/console/control/UsersConsole/components/UsersActions.vue -->
<!-- 操作バー: ユーザーの追加 / 記録してリセット / リセット・一覧の消去 (メニュー) -->
<!-- よく使う「記録してリセット」だけを出し、項目を選ぶリセットや一覧の消去はメニューにまとめる -->
<template>
  <div class="flex flex-wrap items-center gap-2 rounded-box bg-base-200 p-3">
    <!-- 手動でユーザーを追加 (コメントしない ROM 勢など) -->
    <UserPlus class="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
    <input
      v-model="newUserName"
      type="text"
      :maxlength="MANUAL_USER_NAME_MAX"
      :placeholder="t('usersConsole.actions.placeholder')"
      :aria-label="t('usersConsole.actions.placeholder')"
      class="input input-sm input-bordered w-56"
      @keydown.enter="onEnter($event, addUser)"
    />
    <button
      class="btn btn-sm btn-neutral btn-square"
      :disabled="newUserName.trim() === ''"
      :aria-label="t('usersConsole.common.add')"
      :title="t('usersConsole.common.add')"
      @click="addUser"
    >
      <Plus class="h-4 w-4" />
    </button>

    <div class="ml-auto flex items-center gap-2">
      <button
        class="btn btn-sm btn-primary"
        :disabled="!recordEnabled"
        :title="recordEnabled ? undefined : t('usersConsole.scoreRecord.buttonDisabled')"
        @click="emit('record')"
      >
        {{ t('usersConsole.scoreRecord.button') }}
      </button>

      <!-- その他の操作 -->
      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          class="btn btn-sm btn-ghost btn-square"
          :aria-label="t('usersConsole.actions.menu')"
          :title="t('usersConsole.actions.menu')"
        >
          <Ellipsis class="h-4 w-4" />
        </button>
        <ul tabindex="0" class="menu dropdown-content z-20 w-72 rounded-box bg-base-100 p-2 shadow-lg">
          <li class="menu-title">{{ t('usersConsole.reset.title') }}</li>
          <li>
            <button type="button" @click="run(() => usersResetDialog?.open())">
              {{ t('usersConsole.reset.menu') }}
            </button>
          </li>
          <li class="menu-title mt-1">{{ t('usersConsole.actions.listTitle') }}</li>
          <li>
            <button type="button" class="text-warning" @click="run(confirmResetUsers)">
              {{ t('usersConsole.actions.reset') }}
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

  <UsersResetDialog ref="usersResetDialog" @reset="emit('reset', $event)" />
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref } from 'vue'
  import { Ellipsis, Plus, UserPlus } from '@lucide/vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import { isDev } from '@/common/AppEnv'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { MANUAL_USER_NAME_MAX, type UserStatsResetTargetType } from '@/types/api'
  import { usersDevMessages } from '../maps/UsersDevMessageMap'
  import UsersResetDialog from './UsersResetDialog.vue'

  const { t } = useI18n()

  defineProps<{
    addingMock: boolean
    /** 得点列・チーム列のどちらかを表示しているときだけ「記録してリセット」を有効にする */
    recordEnabled: boolean
  }>()
  const emit = defineEmits<{
    add: [userName: string]
    reset: [targets: UserStatsResetTargetType[]]
    resetUsers: []
    record: []
    addMock: []
  }>()

  const newUserName = ref('')
  const usersResetDialog = ref<InstanceType<typeof UsersResetDialog>>()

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

  const confirmResetUsers = async () => {
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: t('usersConsole.confirm.resetTitle'),
      text: t('usersConsole.confirm.resetText'),
      confirmLabel: t('usersConsole.confirm.resetButton'),
    })
    if (confirmed) emit('resetUsers')
  }
</script>
