<!-- src/editor/App.vue -->
<!-- 製品版・開発版の最上位。上部バーの下に、エディター(EditorApp)とジェネレーター表示を切り替えて出す -->
<template>
  <div :data-theme="daisyUiTheme" class="flex h-screen min-w-0 flex-col overflow-hidden bg-base-100 text-base-content">
    <!-- 上部バー(常設) -->
    <TopBar v-model:showGenerator="showGenerator" :generatorState="generatorState" @recheck="checkOneComme" />

    <!-- 上部バーを除いた残りの領域。スクロールは各画面に任せる -->
    <div class="relative flex-1 min-h-0 min-w-0 overflow-hidden">
      <!-- エディター -->
      <div v-show="!showGenerator" class="h-full">
        <EditorApp />
      </div>

      <!-- ジェネレーター＋ツール: 初めて開くときに読み込む -->
      <div v-if="showGenerator" class="h-full">
        <GeneratorView />
      </div>
    </div>

    <!-- 通知(notify.*)と確認ダイアログ(dialog.*)の表示先。テーマを当てている要素の内側に置く -->
    <ToastHost />
    <DialogHost />
  </div>
</template>

<script setup lang="ts">
  import { computed, defineAsyncComponent, onMounted, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import EditorApp from './EditorApp.vue'
  import ToastHost from '@/common/Notice/ToastHost.vue'
  import DialogHost from '@/common/Dialog/DialogHost.vue'
  import { configureDialogLabels } from '@/common/Dialog/dialogState'
  import i18n from '@/i18n/editorI18n'
  import TopBar from './shell/TopBar.vue'
  import type { GeneratorState } from './shell/shellTypes'
  import GeneratorLoading from './shell/GeneratorLoading.vue'
  import { PingOneSDK } from '@/sdk/connection/PingOneSDK'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'

  // ジェネレーター(OneSDK を含む)は切り替えるまで読み込まない
  const GeneratorView = defineAsyncComponent({
    loader: () => import('./shell/GeneratorView.vue'),
    loadingComponent: GeneratorLoading,
  })

  // ダイアログの既定の文言は、開くたびに現在の言語で引く
  configureDialogLabels(() => {
    const t = i18n.global.t
    return {
      ok: t('dialog.ok'),
      cancel: t('common.actions.cancel'),
      confirm: t('dialog.confirm'),
      delete: t('dialog.delete'),
      deleteTitle: t('dialog.deleteTitle'),
      deleteText: t('dialog.deleteText'),
    }
  })

  const showGenerator = ref(false)

  // わんコメに接続できないときも、エディターは動かす(ジェネレーターの切り替えだけ使えなくする)
  const generatorState = ref<GeneratorState>('checking')
  async function checkOneComme() {
    generatorState.value = 'checking'
    generatorState.value = (await PingOneSDK()) ? 'ready' : 'unavailable'
  }
  onMounted(checkOneComme)

  // EditorApp.vue の daisyUiTheme と同じ
  const { data } = storeToRefs(useOmikujiStore())
  const daisyUiTheme = computed(() => data.value.settings.developer.daisyUiTheme)
</script>
