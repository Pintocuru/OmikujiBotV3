<!-- src/ui/bot/KujibikiPanel/editor/KujibikiPanelEditor.vue -->
<template>
  <!-- プレビュー -->
  <KujibikiPanelPreview :settings="kujibikiPanel" />

  <!-- コンポーネント選択 -->
  <DisplayStyleSelector
    v-if="Object.keys(componentOptions).length > 1"
    :modelValue="kujibikiPanel.component"
    :options="componentOptions"
    @update:modelValue="(val) => updateField('component', val)"
  />

  <!-- フキダシアニメーション -->
  <SettingItem labelKey="uiSettings.common.bubbleMotion.label">
    <select
      :value="kujibikiPanel.animation"
      @change="updateField('animation', ($event.target as HTMLSelectElement).value)"
      class="select select-bordered w-full max-w-xs"
    >
      <option v-for="key in enterMotions" :key="key" :value="key">
        {{ t(`mapText.enterMotion.${key}.label`) }}
      </option>
    </select>
  </SettingItem>

  <!-- タイトル -->
  <SettingItem labelKey="uiSettings.kujibikiPanel.title.label">
    <input
      type="text"
      class="input input-bordered w-full"
      :value="kujibikiPanel.label"
      @input="(e) => updateField('label', (e.target as HTMLInputElement).value)"
    />
  </SettingItem>

  <!-- 表示時間 -->
  <SettingItem
    labelKey="uiSettings.kujibikiPanel.displaySeconds.label"
    descriptionKey="uiSettings.kujibikiPanel.displaySeconds.description"
  >
    <input
      type="number"
      class="input input-bordered w-24"
      :value="kujibikiPanel.displaySeconds"
      min="0"
      max="60"
      @change="(e) => updateDisplaySeconds(e.target as HTMLInputElement)"
    />
  </SettingItem>

  <!-- 画像系コンポーネント専用設定 -->
  <template v-if="isVisual">
    <!-- フレームキャラクター -->
    <CharacterSlotsDialog
      class="mt-4"
      :title="t('uiSettings.kujibikiPanel.character.title')"
      :characters="[kujibikiPanel.character]"
      :slot-label="(n) => t('uiSettings.kujibikiPanel.character.label', { n })"
      @select="(_index, payload) => updateField('character', CharacterReferenceSchema.parse(payload))"
    />

    <SettingItem labelKey="uiSettings.kujibikiPanel.iconSize.label">
      <div class="flex flex-col gap-2 w-full">
        <!-- スライダー -->
        <input
          type="range"
          min="16"
          max="512"
          step="8"
          class="range range-primary w-full"
          :value="kujibikiPanel.iconSize ?? 128"
          @input="(e) => updateField('iconSize', Number((e.target as HTMLInputElement).value))"
        />

        <!-- 現在値の表示 -->
        <div class="text-right text-sm opacity-70">{{ kujibikiPanel.iconSize ?? 128 }} px</div>
      </div>
    </SettingItem>
  </template>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { KujibikiPanelType, KujibikiPanelSchema } from '@/types/ui'
  import { CharacterReferenceSchema } from '@/types/OmikujiData/assets/CharacterSchema'
  import {
    getKujibikiPanelComponent,
    getKujibikiPanelComponentSets,
  } from '@/ui/bot/KujibikiPanel/KujibikiPanelRegistry'
  import KujibikiPanelPreview from './KujibikiPanelPreview.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import CharacterSlotsDialog from '@/ui/common/CharacterSlotsDialog.vue'
  import { enterMotions } from '@/types/OmikujiData'

  const { t } = useI18n()

  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)

  const kujibikiPanel = computed<KujibikiPanelType>(() =>
    KujibikiPanelSchema.parse(data.value.ui.settings.kujibikiPanel ?? {})
  )

  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = kujibikiPanel.value.component
    if (!getKujibikiPanelComponent(currentId)) {
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    }
    for (const set of Object.values(getKujibikiPanelComponentSets())) {
      for (const [id, definition] of Object.entries(set)) {
        options[id] = { label: t(definition.labelKey) }
      }
    }
    return options
  })

  const isVisual = computed(() => getKujibikiPanelComponent(kujibikiPanel.value.component)?.isVisual === true)

  // 表示時間は 0〜60 に収める(範囲外はスキーマ側で既定値に戻り、入力欄の表示とずれるため)
  const updateDisplaySeconds = (input: HTMLInputElement) => {
    const value = Math.min(60, Math.max(0, Math.round(Number(input.value)) || 0))
    input.value = String(value)
    updateField('displaySeconds', value)
  }

  // Field update
  const updateField = (field: keyof KujibikiPanelType, value: unknown) => {
    omikujiStore.updateItemSettings('kujibikiPanel', {
      ...kujibikiPanel.value,
      [field]: value,
    })
  }
</script>
