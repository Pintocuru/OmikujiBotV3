<!-- src/generator/App.vue -->
<template>
  <div class="bg-base-100 transparent-bg overflow-hidden">
    <!-- 接続状態インジケーター（全状態で常時マウント。表示・受信・HTTP の層ごとの状態を集約して出す） -->
    <ConnectionStatusIndicator
      :status="appStore.status"
      :receive="appStore.receiveStatus"
      :http="appStore.httpStatus"
      :is-file="isFileProtocol"
      :mismatches="mismatches.map(formatUnsupportedBrief)"
    />

    <!-- クールダウンのブロックやエラーの通知(右下。設定がオンのときだけ中身が出る。UI・layout の設定に関係なく表示) -->
    <NoticeWidget :style="fontFamilyStyle" />

    <!-- 初期化完了後のメイン表示 -->
    <div
      v-if="appStore.status === 'ready' && appStore.hasData"
      class="h-screen overflow-hidden"
      :style="fontFamilyStyle"
      data-theme="transparent"
    >
      <!-- このビルドで未登録の UI / layout / gameScript をデータが使っている: 無表示にせず「データ不一致」を表示 -->
      <DataMismatchNotice v-if="mismatches.length > 0" :unsupported="mismatches" class="m-2" />

      <!-- layout 指定あり: 専用レイアウトに委譲 -->
      <component v-if="layoutComponent" :is="layoutComponent" />

      <!-- 通常: settings に設定のある UI を表示 -->
      <template v-else v-for="item in activeComponents" :key="item.kind">
        <component :is="item.component" />
      </template>
    </div>

    <!-- 初期化は完了したが、omikujiData.js もサーバーもデータがない -->
    <NoDataInfo v-else-if="appStore.status === 'ready'" :error-detail="appStore.dataErrorDetail ?? undefined" />

    <!-- 画面を出せない致命的な失敗(わんコメ未接続・HTTP 不可では、ここに来ない。それらはインジケーターで伝える) -->
    <ErrorInfo v-else-if="appStore.status === 'error'" />
  </div>
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted } from 'vue'
  import { UiKind } from '@/types/OmikujiData'
  import { resolveFontFamilyStyle } from '@/common/FontFamily/fontFamily'
  import { isFileProtocol } from '@/common/AppEnv'
  import { useAppInitializer } from '@/generator/composables/useAppInitializer'
  import { useRuleProcessor } from '@/generator/composables/useRuleProcessor'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import ErrorInfo from '@/common/ErrorInfo/ErrorInfo.vue'
  import NoDataInfo from '@/common/ErrorInfo/NoDataInfo.vue'
  import ConnectionStatusIndicator from '@/common/ErrorInfo/ConnectionStatusIndicator.vue'
  import NoticeWidget from './components/NoticeWidget.vue'
  import { getLayoutLoader, getUiLoader } from '@/ui/uiRegistry'
  import DataMismatchNotice from '@/common/buildValidation/DataMismatchNotice.vue'
  import { defineGuardedAsyncComponent } from '@/common/buildValidation/guardedAsyncComponent'
  import { formatUnsupportedBrief, validateAgainstBuild } from '@/common/buildValidation/validateAgainstBuild'
  import { generatorApi } from '@/manager/services/generatorApi'
  import { useManagerStore } from '@/manager/stores/useManagerStore'

  const appStore = useAppStore()
  const fontFamilyStyle = computed(() => resolveFontFamilyStyle(appStore.data.ui.fontFamily))

  // settings に設定がある UI だけ表示
  // defineGuardedAsyncComponent は呼ぶたびに新しいコンポーネント定義を作る。
  // computed が再計算されるたびに UI が作り直されないよう、種類ごとに使い回す
  const guardedCache = new Map<string, ReturnType<typeof defineGuardedAsyncComponent>>()
  const getGuarded = (
    type: 'ui' | 'layout',
    key: string,
    loader: Parameters<typeof defineGuardedAsyncComponent>[0]
  ) => {
    const cacheKey = `${type}:${key}`
    let component = guardedCache.get(cacheKey)
    if (!component) {
      component = defineGuardedAsyncComponent(loader, { type, key })
      guardedCache.set(cacheKey, component)
    }
    return component
  }

  const activeComponents = computed(() => {
    const { settings } = appStore.data.ui
    return (Object.keys(settings) as UiKind[])
      .filter((kind) => settings[kind])
      .flatMap((kind) => {
        const loader = getUiLoader(kind)
        return loader ? [{ kind, component: getGuarded('ui', kind, loader) }] : [] // 未登録の UI は mismatches で通知
      })
  })

  // layout ベース
  const layoutComponent = computed(() => {
    const { layout } = appStore.data.ui
    const loader = layout ? getLayoutLoader(layout) : undefined
    return loader && layout ? getGuarded('layout', layout, loader) : null
  })

  // データと登録内容(registry)から決まるため、store に持たず computed で求める(エディターの読み込み検証と同じ関数)
  const mismatches = computed(() => validateAgainstBuild(appStore.data))

  const { initialize, dispose } = useAppInitializer()

  // サーバー(プラグイン)接続状態: エディターと同じく定期的に確認し、レイアウトやトリガーの server 条件が読めるようにする
  const managerStore = useManagerStore()
  let healthCheckTimer: ReturnType<typeof setInterval> | undefined
  const checkServerConnection = async () => {
    managerStore.isServerConnected = await generatorApi.getHealth()
  }
  onMounted(() => {
    initialize()
    void checkServerConnection()
    healthCheckTimer = setInterval(() => void checkServerConnection(), 5000)
  })
  onUnmounted(() => {
    dispose()
    if (healthCheckTimer) clearInterval(healthCheckTimer)
  })
  useRuleProcessor()
</script>
