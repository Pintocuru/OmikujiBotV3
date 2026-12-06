<!-- src/editor/apps/JsonMerge/JsonMergeEditor.vue -->
<template>
  <div class="space-y-4">
    <!-- マージされる範囲 -->
    <div class="alert alert-info alert-soft text-xs">
      <Info class="w-4 h-4 shrink-0" />
      <span>{{
        'マージされるのはデータ(events / assets)だけです。画像・音声は、build.ts の extraFiles で別途コピー指定してください。'
      }}</span>
    </div>

    <!-- マージ順 -->
    <div class="flex items-end justify-between gap-2">
      <div class="min-w-0">
        <h3 class="font-bold text-sm">{{ 'マージ順' }}</h3>
        <p class="text-xs text-base-content/60">
          {{ '上から順に取り込み、最後に本体を重ねます。同じキーは後のものが優先されます。' }}
        </p>
      </div>
      <button type="button" class="btn btn-sm btn-secondary gap-2 shrink-0" @click="addItem">
        <Plus class="w-4 h-4" />
        {{ 'マージ元を追加' }}
      </button>
    </div>

    <NoParamsCard v-if="items.length === 0" :message="'マージ元なし'" :sub="'「マージ元を追加」から追加'" />

    <div class="space-y-1">
      <!-- ドラッグで並べ替えできるマージ元 (上から先に取り込む) -->
      <VueDraggable v-model="items" handle=".drag-handle" :animation="200" class="space-y-1">
        <div
          v-for="(item, index) in items"
          :key="item.id"
          class="flex items-center gap-2 text-sm bg-base-100 p-2 rounded shadow-sm transition-all cursor-pointer"
          :class="selectedId === item.id ? 'ring-2 ring-primary' : 'hover:shadow-md'"
          @click="selectedId = item.id"
        >
          <span class="drag-handle cursor-move shrink-0" :title="'ドラッグして並べ替え'">
            <GripVertical class="w-4 h-4 text-base-content/60 hover:text-base-content" />
          </span>
          <span class="badge badge-sm badge-neutral shrink-0">{{ index + 1 }}</span>

          <div class="flex-1 min-w-0">
            <div class="truncate font-medium">{{ item.name || 'マージ元' }}</div>
            <div class="truncate text-xs text-base-content/60">
              {{ item.sourceFile || '(ファイル未設定)' }}
            </div>
          </div>

          <!-- ビルドで解決できないとき、一覧の時点で分かるようにする -->
          <span
            v-if="isProblem(item.sourceFile)"
            :title="'マージ元を解決できません(ビルドで失敗します)'"
            class="shrink-0"
          >
            <AlertTriangle class="w-4 h-4 text-error" />
          </span>
          <span v-else-if="productScopeOf(item.sourceFile)" class="badge badge-sm badge-outline shrink-0">
            {{ 'Product' }}
          </span>

          <div class="shrink-0" @click.stop>
            <MenuDropdown @duplicate="duplicateItem(item.id)" @delete="removeItem(item.id)" />
          </div>
        </div>
      </VueDraggable>

      <!-- 本体 (最後にマージされ、並べ替えできない) -->
      <div class="flex items-center gap-2 text-sm bg-base-200 p-2 rounded border border-dashed border-base-content/30">
        <Flag class="w-4 h-4 shrink-0 text-base-content/60" />
        <div class="min-w-0">
          <div class="font-medium">{{ 'この設定ファイル(本体)' }}</div>
          <div class="text-xs text-base-content/60">
            {{ '最後にマージ。characters・ui・settings は本体のものが使われます' }}
          </div>
        </div>
      </div>
    </div>

    <!-- 選択中のマージ元の設定 -->
    <template v-if="selectedItem">
      <div class="px-4 py-2 font-bold text-sm bg-base-300 rounded-t">
        {{ `マージ元の設定: ${selectedItem.name || `マージ元${selectedIndex + 1}`}` }}
      </div>

      <div class="space-y-4">
        <SettingItem icon="Pencil" :label="'マージ名'" :description="'識別しやすい名前'">
          <input
            type="text"
            :value="selectedItem.name"
            class="input w-full"
            @input="updateItem(selectedItem.id, { name: ($event.target as HTMLInputElement).value })"
          />
        </SettingItem>

        <JsonMergeSourceFileSelector
          :source-file="selectedItem.sourceFile"
          :key-suffix="selectedItem.keySuffix"
          :sources="sources"
          @update="(patch) => updateItem(selectedItem!.id, patch)"
        />

        <JsonMergeCharacterRemap
          :character-map="selectedItem.characterMap"
          :characters="characters"
          @update="(characterMap) => updateItem(selectedItem!.id, { characterMap })"
        />

        <JsonMergeIconRemap
          :icon-remaps="selectedItem.iconRemaps"
          @update="(iconRemaps) => updateItem(selectedItem!.id, { iconRemaps })"
        />
      </div>
    </template>

    <!-- マージ結果の確認 (ビルドと同じ処理で計算) -->
    <JsonMergePreview :state="previewState" :sources="sources" :items="items" />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { VueDraggable } from 'vue-draggable-plus'
  import { AlertTriangle, Flag, GripVertical, Info, Plus } from '@lucide/vue'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import MenuDropdown from '@/editor/parts/MenuDropdown.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import JsonMergeSourceFileSelector from './JsonMergeSourceFileSelector.vue'
  import JsonMergeCharacterRemap from './JsonMergeCharacterRemap.vue'
  import JsonMergeIconRemap from './JsonMergeIconRemap.vue'
  import JsonMergePreview from './JsonMergePreview.vue'
  import { useJsonMergeItems } from './useJsonMergeItems'
  import { useJsonMergeSources } from './useJsonMergeSources'
  import { useJsonMergePreview } from './useJsonMergePreview'

  const { data } = storeToRefs(useOmikujiStore())

  const { items, selectedId, selectedItem, updateItem, addItem, duplicateItem, removeItem } = useJsonMergeItems()
  const sources = useJsonMergeSources()
  const previewState = useJsonMergePreview(sources)

  // 「このファイルのキャラクター」= 置き換え先の候補
  const characters = computed(() => data.value.assets.characters)

  const selectedIndex = computed(() => items.value.findIndex((item) => item.id === selectedId.value))

  // 解決できない(未選択・見つからない・自分自身)マージ元
  const isProblem = (sourceFile: string): boolean => {
    const kind = sources.statusOf(sourceFile).kind
    return kind === 'unset' || kind === 'missing' || kind === 'self'
  }

  // Product のファイルが使われるとき (置き場が複数あるときだけ区別する)
  const productScopeOf = (sourceFile: string): boolean => {
    const status = sources.statusOf(sourceFile)
    return status.kind === 'ok' && status.scope === 'product' && sources.searchScopes.value.length > 1
  }
</script>
