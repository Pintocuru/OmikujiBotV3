<!-- src/editor/events/pad/PadTriggerEditor.vue -->
<template>
  <!-- 補足(プラットフォームの注意など) -->
  <InformationCard variant="info" class="mb-4 p-4">
    {{ t('padEditor.notice') }}
  </InformationCard>

  <SettingItem icon="LayoutGrid" labelKey="padTrigger.padLabel" descriptionKey="padTrigger.padDescription">
    <!-- グリッドサイズ切り替えタブ -->
    <div
      role="tablist"
      :aria-label="t('padTrigger.gridSizeLabel')"
      class="mb-2 flex w-fit gap-1 border-b border-base-300"
    >
      <button
        v-for="size in gridSizes"
        :key="size"
        type="button"
        role="tab"
        :aria-selected="gridSize === size"
        class="rounded-t px-3 py-1 text-sm transition-colors"
        :class="
          gridSize === size
            ? 'border-b-2 border-primary font-semibold text-primary'
            : 'border-b-2 border-transparent text-base-content/60 hover:text-base-content'
        "
        @click="gridSize = size"
      >
        {{ size }}×{{ size }}
      </button>
    </div>

    <!-- 選択したサイズのグリッドで選ぶ (LiveConsole のボタン配置と同じ並び) -->
    <div class="grid w-full max-w-md gap-2" :style="{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }">
      <button
        v-for="id in visiblePadIds"
        :key="id"
        type="button"
        class="btn relative h-auto min-h-12 min-w-0 flex-col gap-0 overflow-hidden p-1"
        :class="[
          displays[id].color ? padButtonClass[displays[id].color] : '',
          padId === id ? 'ring-2 ring-primary ring-offset-2 ring-offset-base-100' : '',
        ]"
        :aria-pressed="padId === id"
        :title="padTitle(id)"
        :aria-label="padTitle(id)"
        @click="padId = id"
      >
        <span class="text-sm">{{ padNumber(id) }}</span>
        <span v-if="displays[id].name" class="w-full truncate text-xs font-normal">{{ displays[id].name }}</span>
        <span v-if="displays[id].inUse" class="absolute right-1 top-1 h-2 w-2 rounded-full bg-current" />
      </button>
    </div>
  </SettingItem>

  <SettingItem icon="Palette" labelKey="padTrigger.styleLabel" descriptionKey="padTrigger.styleDescription">
    <input
      v-model="label"
      type="text"
      class="input input-bordered w-full max-w-md"
      :maxlength="PAD_LABEL_MAX"
      :aria-label="t('padTrigger.styleLabel')"
    />
    <div class="mt-2 flex flex-wrap gap-2" role="group" :aria-label="t('padTrigger.colorLabel')">
      <button
        type="button"
        class="btn btn-sm"
        :class="!color ? 'ring-2 ring-primary' : ''"
        :aria-pressed="!color"
        @click="color = undefined"
      >
        {{ t('padTrigger.colorDefault') }}
      </button>
      <button
        v-for="option in daisyUIColor"
        :key="option"
        type="button"
        class="btn btn-sm btn-square"
        :class="[padButtonClass[option], color === option ? 'ring-2 ring-base-content' : '']"
        :aria-label="option"
        :title="option"
        :aria-pressed="color === option"
        @click="color = option"
      />
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import {
    PAD_LABEL_MAX,
    padGridSize,
    padIds,
    padLayouts,
    type PadIdType,
    type PadStyleType,
    type PadTriggerType,
  } from '@/types/OmikujiData'
  import { daisyUIColor } from '@/types/core/DaisyUiTheme'
  import { describePads, padButtonClass } from '@/common/pads/padDisplay'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import InformationCard from '@/editor/parts/InformationCard.vue'

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: PadTriggerType
    selectedItemKey: string | null
  }>()

  const omikujiStore = useOmikujiStore()
  const { updateEventProperty, updateSettingsSection } = omikujiStore

  /** 選択可能なグリッドサイズ (縦横同一。構成の定義から導出する) */
  const gridSizes = padLayouts.map((layout) => padGridSize[layout])
  type GridSize = (typeof gridSizes)[number]

  const gridSize = ref<GridSize>(4)

  /** 'pad-3' → 3 */
  const padNumber = (id: PadIdType) => Number(id.replace('pad-', ''))

  /** 現在のタブで表示する範囲のパッドのみ */
  const visiblePadIds = computed<PadIdType[]>(() =>
    padIds.filter((id) => padNumber(id) <= gridSize.value * gridSize.value)
  )

  const padId = computed<PadIdType>({
    get: () => props.modelValue.padId,
    set: (value) => {
      if (!props.selectedItemKey) return
      updateEventProperty('pads', props.selectedItemKey, 'trigger', { ...props.modelValue, padId: value })
    },
  })

  const displays = computed(() => describePads(omikujiStore.data))
  const padTitle = (id: PadIdType) =>
    [
      t('padTrigger.padName', { n: padNumber(id) }),
      displays.value[id].name,
      displays.value[id].inUse ? t('padTrigger.inUse') : '',
    ]
      .filter(Boolean)
      .join(' / ')

  const updateStyle = (updates: PadStyleType) =>
    updateSettingsSection('pads', { [padId.value]: { ...omikujiStore.data.settings.pads[padId.value], ...updates } })

  const label = computed({
    get: () => omikujiStore.data.settings.pads[padId.value]?.label ?? '',
    set: (value: string) => updateStyle({ label: value || undefined }),
  })
  const color = computed({
    get: () => omikujiStore.data.settings.pads[padId.value]?.color,
    set: (value: PadStyleType['color']) => updateStyle({ color: value }),
  })
</script>
