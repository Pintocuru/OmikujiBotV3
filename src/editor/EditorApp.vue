<!-- src/editor/EditorApp.vue -->
<template>
  <div class="relative h-full min-h-0 min-w-0 overflow-hidden">
    <!-- サイドバー -->
    <SidebarDrawer />

    <!-- メインコンテンツ -->
    <div class="h-full overflow-x-hidden p-4 pb-16 xl:pl-64">
      <div class="mx-auto max-w-5xl">
        <NavigationBar v-if="!isDevWorld" />
        <!-- デブワールド(NoData) -->
        <AppDevWorld v-if="isDevWorld" />
        <!-- トップページ -->
        <TopPage v-else-if="isTopPage" />
        <!-- 各種コンテンツエリア -->
        <ContentArea v-else />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { onMounted, onUnmounted, computed, watch } from 'vue'
  import { storeToRefs } from 'pinia'

  import { isDev } from '@/common/AppEnv'
  import { OmikujiDataType } from '@/types/OmikujiData'

  import AppDevWorld from './shell/AppDevWorld.vue'
  import TopPage from './content/TopPage.vue'
  import ContentArea from './content/ContentArea.vue'
  import SidebarDrawer from './sidebar/SidebarDrawer.vue'
  import NavigationBar from './shell/NavigationBar.vue'
  import { useOmikujiStore } from './stores/useOmikujiStore'
  import { useNavigationStore } from './stores/useNavigationStore'
  import i18n from '@/i18n/editorI18n'

  import { notify } from '@/common/Notice/notify'
  import { useManagerStore } from '@/manager/stores/useManagerStore'
  import { generatorApi } from '@/manager/services/generatorApi'

  // stores
  const omikujiStore = useOmikujiStore()
  const managerStore = useManagerStore()
  const { data, dataSource, hasChanged } = storeToRefs(omikujiStore)
  const { isServerConnected } = storeToRefs(managerStore)
  const { isTopPage } = storeToRefs(useNavigationStore())

  // テーマと、データ未読込(開発版の起動直後)かどうかの判定
  const isDevWorld = computed(() => isDev && dataSource.value === 'unknown')

  // 言語設定を vue-i18n に反映(データ読み込み時・設定変更時)
  watch(
    () => data.value.settings.editor.locale,
    (locale) => {
      i18n.global.locale.value = locale
    },
    { immediate: true }
  )

  // 未保存変更がある間だけ、閉じる・再読み込み・ブラウザ戻るで確認を出す
  const confirmUnsavedChanges = (event: BeforeUnloadEvent) => {
    if (!hasChanged.value) return
    event.preventDefault()
    event.returnValue = ''
  }

  let healthCheckTimer: ReturnType<typeof setInterval> | undefined
  let healthCheckInProgress = false

  const checkServerConnection = async (): Promise<boolean> => {
    if (healthCheckInProgress) return isServerConnected.value
    healthCheckInProgress = true
    try {
      const connected = await generatorApi.getHealth()
      isServerConnected.value = connected
      return connected
    } finally {
      healthCheckInProgress = false
    }
  }

  onMounted(async () => {
    window.addEventListener('beforeunload', confirmUnsavedChanges)
    const isHealth = await checkServerConnection()
    // サーバー停止も検知できるよう、接続状態を定期的に更新する
    healthCheckTimer = setInterval(() => {
      void checkServerConnection()
    }, 5000)

    if (isHealth) {
      if (isDev) return // devならデータを読まない
      try {
        const lowData = (await generatorApi.loadGeneratorConfig()) as OmikujiDataType
        if (lowData) {
          if (!omikujiStore.loadData(lowData)) return // 読み込み拒否(エラー表示済み)
          notify.success('読み込み完了', { text: `${lowData.meta.name} を読み込みました` })
          return
        }
      } catch (e) {
        console.warn('loadGeneratorConfig failed:', e)
      }
    }

    // ローカルを読む
    const result = omikujiStore.openLocalOmikujiData()
    if (result === 'rejected') return // 読み込み拒否(エラー表示済み)
    if (result === 'empty') {
      // サーバーにも omikujiData.js にもデータがなかった: 読み込んだと偽らず、初期データで開始したことを伝える
      notify.info('データがありません', { text: 'omikujiData.js が見つからないため、初期データで開始しました。' })
      return
    }
    notify.success('読み込み完了', { text: 'omikujiData.js を読み込みました。' })
  })

  onUnmounted(() => {
    window.removeEventListener('beforeunload', confirmUnsavedChanges)
    if (healthCheckTimer) clearInterval(healthCheckTimer)
  })
</script>
