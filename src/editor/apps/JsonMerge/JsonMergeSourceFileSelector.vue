<!-- src/editor/apps/JsonMerge/JsonMergeSourceFileSelector.vue -->
<template>
  <div class="space-y-3">
    <!-- マージ元ファイル -->
    <SettingItem icon="FileText" :label="'マージ元ファイル'">
      <div class="flex items-center gap-2">
        <select :value="sourceFile" class="select select-bordered w-full" @change="onSourceChange">
          <option disabled value="">{{ 'ファイルを選択' }}</option>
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
        <span class="tooltip tooltip-top" :data-tip="'ファイル一覧を読み直す'">
          <button
            type="button"
            class="btn btn-sm btn-square"
            :aria-label="'ファイル一覧を読み直す'"
            @click="sources.refresh()"
          >
            <RefreshCw class="w-4 h-4" />
          </button>
        </span>
      </div>

      <!-- ビルドでの扱い -->
      <p v-if="status.kind === 'unset'" class="text-error text-sm mt-2">{{ 'ファイルを選択してください' }}</p>
      <p v-else-if="status.kind === 'missing'" class="text-error text-sm mt-2">
        {{ `「${sourceFile}」が見つかりません(ビルドで失敗します)` }}
      </p>
      <p v-else-if="status.kind === 'self'" class="text-error text-sm mt-2">
        {{ '開いているファイル自身は取り込めません(ビルドで再帰し続けます)' }}
      </p>
      <p v-else-if="status.kind === 'ok' && sources.searchScopes.value.length > 1" class="text-xs mt-2">
        {{ `${scopeLabel(status.scope)} のファイルを使います` }}
      </p>
    </SettingItem>

    <!-- キー接尾辞 -->
    <SettingItem
      icon="Tag"
      :label="'キー接尾辞'"
      :description="'このファイルの events と mikuji のキーの末尾に付けます(先頭は自動で大文字)。同じキーを持つファイルを複数マージするときの衝突回避用です。scenarios などには付かず、同じキーは後のものが優先されます'"
    >
      <input
        type="text"
        :value="keySuffix"
        class="input input-bordered w-full"
        :placeholder="'例: Janken'"
        @input="emit('update', { keySuffix: ($event.target as HTMLInputElement).value })"
      />
    </SettingItem>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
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

  const status = computed(() => props.sources.statusOf(props.sourceFile))
  const isListed = computed(() => props.sources.candidates.value.some((c) => c.name === props.sourceFile))

  const scopeLabel = (scope: PresetScope) => (scope === 'product' ? 'Product' : '本家')
  const candidatesOf = (scope: PresetScope) => props.sources.candidates.value.filter((c) => c.scope === scope)

  const onSourceChange = (event: Event) => {
    emit('update', { sourceFile: (event.target as HTMLSelectElement).value })
  }
</script>
