<!-- src/editor/apps/JsonMerge/JsonMergeSourceFileSelector.vue -->
<template>
  <div class="space-y-3">
    <!-- マージ元ファイル -->
    <SettingItem icon="FileText" :label="t('jsonMerge.source.label')">
      <div class="flex items-center gap-2">
        <select :value="sourceFile" class="select select-bordered w-full" @change="onSourceChange">
          <option disabled value="">{{ t('jsonMerge.source.chooseFile') }}</option>
          <!-- 一覧にない名前が保存されているとき、空白に見えないよう残す -->
          <option v-if="sourceFile && !isListed" :value="sourceFile">{{ sourceFile }}</option>
          <template v-if="sources.searchScopes.value.length > 1">
            <optgroup v-for="scope in sources.searchScopes.value" :key="scope" :label="scopeLabel(scope)">
              <option v-for="candidate in candidatesOf(scope)" :key="candidate.name" :value="candidate.name">
                {{ candidate.name }}
              </option>
            </optgroup>
          </template>
          <template v-else>
            <option v-for="candidate in sources.candidates.value" :key="candidate.name" :value="candidate.name">
              {{ candidate.name }}
            </option>
          </template>
        </select>
        <span class="tooltip tooltip-top" :data-tip="t('jsonMerge.source.reload')">
          <button
            type="button"
            class="btn btn-sm btn-square"
            :aria-label="t('jsonMerge.source.reload')"
            @click="sources.refresh()"
          >
            <RefreshCw class="w-4 h-4" />
          </button>
        </span>
      </div>

      <!-- ビルドでの扱い -->
      <p v-if="status.kind === 'unset'" class="text-error text-sm mt-2">{{ t('jsonMerge.source.missingFile') }}</p>
      <p v-else-if="status.kind === 'missing'" class="text-error text-sm mt-2">
        {{ t('jsonMerge.source.notFound', { name: sourceFile }) }}
      </p>
      <p v-else-if="status.kind === 'self'" class="text-error text-sm mt-2">{{ t('jsonMerge.source.self') }}</p>
      <p v-else-if="status.kind === 'ok' && sources.searchScopes.value.length > 1" class="text-xs mt-2">
        {{ t('jsonMerge.source.resolvedIn', { scope: scopeLabel(status.scope) }) }}
      </p>
    </SettingItem>

    <!-- キー接尾辞 -->
    <SettingItem
      icon="Tag"
      :label="t('jsonMerge.source.suffixLabel')"
      :description="t('jsonMerge.source.suffixDescription')"
    >
      <input
        type="text"
        :value="keySuffix"
        class="input input-bordered w-full"
        :placeholder="t('jsonMerge.source.suffixPlaceholder')"
        @input="emit('update', { keySuffix: ($event.target as HTMLInputElement).value })"
      />
    </SettingItem>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { RefreshCw } from '@lucide/vue'
  import type { PresetScope } from '@server/api/actions'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import type { JsonMergeItemType } from '@/types/OmikujiData'
  import type { JsonMergeSources } from './useJsonMergeSources'

  const props = defineProps<{
    sourceFile: string
    keySuffix: string
    sources: JsonMergeSources
  }>()

  const emit = defineEmits<{
    update: [patch: Partial<JsonMergeItemType>]
  }>()

  const { t } = useI18n()

  const status = computed(() => props.sources.statusOf(props.sourceFile))
  const isListed = computed(() => props.sources.candidates.value.some((c) => c.name === props.sourceFile))

  const scopeLabel = (scope: PresetScope) =>
    t(scope === 'product' ? 'jsonMerge.source.scopeProduct' : 'jsonMerge.source.scopeData')
  const candidatesOf = (scope: PresetScope) => props.sources.candidates.value.filter((c) => c.scope === scope)

  const onSourceChange = (event: Event) => {
    emit('update', { sourceFile: (event.target as HTMLSelectElement).value })
  }
</script>
