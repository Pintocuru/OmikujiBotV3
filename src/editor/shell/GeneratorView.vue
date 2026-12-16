<!-- src/editor/shell/GeneratorView.vue -->
<template>
  <!-- 左: ジェネレーターの表示ステージ / 右: ツール(重ならないよう横に並べる) -->
  <div class="flex h-full min-h-0 min-w-0 overflow-hidden bg-base-100 text-base-content">
    <div class="min-h-0 min-w-0 flex-1 p-2">
      <GeneratorStage>
        <GeneratorApp />
      </GeneratorStage>
    </div>

    <!-- ツール(右上は切り替えボタンが使うので、上を空ける) -->
    <aside
      v-show="showTools"
      class="w-104 max-w-[40%] min-w-0 shrink-0 overflow-x-hidden overflow-y-auto space-y-2 pt-14 pr-2 pb-2"
    >
      <TestComment />
      <VirtualStreamPanel />
      <EvaluationBlock />
      <button class="btn btn-sm btn-warning w-full" @click="resetAll">
        {{ t('shell.generatorView.resetSession') }}
      </button>
    </aside>

    <!-- ツールの表示切り替え -->
    <button class="btn btn-sm btn-outline fixed bottom-2 right-2 z-9999 bg-base-100" @click="showTools = !showTools">
      {{ t('shell.generatorView.tools') }} {{ showTools ? '▶' : '◀' }}
    </button>
  </div>
</template>

<script setup lang="ts">
  // ! ジェネレーターに依存する部分(OneSDK を含む)はこのファイルに集約し、editor/App.vue から遅延読み込みする
  import { onUnmounted, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import GeneratorApp from '@/generator/App.vue'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import GeneratorStage from './GeneratorStage.vue'
  import TestComment from '@/editor/preview/TestComment/TestComment.vue'
  import VirtualStreamPanel from '@/editor/preview/VirtualStreamPanel/VirtualStreamPanel.vue'
  import EvaluationBlock from '@/editor/preview/EvaluationBlock/EvaluationBlock.vue'
  import { setHttpAttemptOverride } from '@/sdk/http/httpAvailability'

  const { t } = useI18n()
  // エディターは file:// で開くが、Chrome からはわんコメの HTTP に届くため、この画面経由では実際に試す
  setHttpAttemptOverride(true)
  onUnmounted(() => setHttpAttemptOverride(false))
  const appStore = useAppStore()
  const showTools = ref(true)

  // セッションリセット
  function resetAll() {
    appStore.resetStreamData()
  }
</script>
