<!-- src/ui/bot/CommentBubble/editor/CommentBubbleEditor.vue -->
<template>
  <!-- プレビュー表示 -->
  <CommentBubblePreview
    :settings="bubble"
    :fontFamily="fontFamily"
    :characterKey="previewCharacterKey"
    :character="persistentCharacter"
  />

  <!-- コンポーネント選択 -->
  <DisplayStyleSelector
    :modelValue="bubble.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />

  <!-- キャラクター -->
  <SettingItem
    v-if="hasCharacter"
    labelKey="uiSettings.commentBubble.persistentCharacter.label"
    descriptionKey="uiSettings.commentBubble.persistentCharacter.description"
  >
    <CharacterIconPicker
      :character-key="bubble.persistentCharacter"
      :is-icon-key="false"
      @select="(p) => update('persistentCharacter', p.characterKey)"
    />
  </SettingItem>

  <!-- キャラクターの大きさ -->
  <SettingItem
    v-if="hasCharacter"
    labelKey="uiSettings.commentBubble.characterSize.label"
    descriptionKey="uiSettings.commentBubble.characterSize.description"
    :showReset="true"
    @reset="resetField('characterSize')"
  >
    <input
      type="range"
      min="64"
      max="320"
      step="16"
      class="range range-primary w-full max-w-xs"
      :value="bubble.characterSize"
      @input="(e) => update('characterSize', Number((e.target as HTMLInputElement).value))"
    />
    <div class="mt-2 text-sm">
      {{ t('uiSettings.commentBubble.characterSize.current', { size: bubble.characterSize }) }}
    </div>
  </SettingItem>

  <!-- 登場モーション -->
  <SettingItem labelKey="uiSettings.common.enterMotion.label" :showReset="true" @reset="resetField('enterMotion')">
    <select
      :value="bubble.enterMotion"
      @change="(e) => update('enterMotion', (e.target as HTMLSelectElement).value as EnterMotionType)"
      class="select w-full max-w-xs"
    >
      <option v-for="key in enterMotions" :key="key" :value="key">
        {{ t(`mapText.enterMotion.${key}.label`) }}
      </option>
    </select>
  </SettingItem>

  <!-- 退場モーション -->
  <SettingItem labelKey="uiSettings.common.leaveMotion.label" :showReset="true" @reset="resetField('leaveMotion')">
    <select
      :value="bubble.leaveMotion ?? ''"
      @change="(e) => update('leaveMotion', ((e.target as HTMLSelectElement).value || undefined) as EnterMotionType)"
      class="select w-full max-w-xs"
    >
      <option value="">{{ t('uiSettings.common.sameAsEnterMotion') }}</option>
      <option v-for="key in enterMotions" :key="key" :value="key">
        {{ t(`mapText.enterMotion.${key}.label`) }}
      </option>
    </select>
  </SettingItem>

  <!-- 自動非表示 -->
  <SettingItem
    labelKey="uiSettings.commentBubble.autoHide.label"
    descriptionKey="uiSettings.commentBubble.autoHide.description"
  >
    <input
      type="checkbox"
      class="toggle toggle-primary"
      :checked="bubble.autoHide"
      @change="(e) => update('autoHide', (e.target as HTMLInputElement).checked)"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { enterMotions, EnterMotionType } from '@/types/OmikujiData'
  import { CommentBubbleSchema, CommentBubbleType } from '@/types/ui'
  import {
    getCommentBubbleComponent,
    getCommentBubbleComponentSets,
  } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import CommentBubblePreview from './CommentBubblePreview.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import CharacterIconPicker from '@/editor/parts/CharacterPicker/CharacterIconPicker.vue'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'

  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const { t } = useI18n()

  const bubble = computed(() => data.value.ui.settings.commentBubble ?? CommentBubbleSchema.parse({}))
  const fontFamily = computed(() => data.value.ui.fontFamily)
  const { characterMap } = useCharacterLookup()

  // プレビュー用: 常時表示キャラクター。未選択・不明なら表示しない(生成物と同じ)
  const previewCharacterKey = computed(() =>
    characterMap.value[bubble.value.persistentCharacter] ? bubble.value.persistentCharacter : undefined
  )
  const persistentCharacter = computed(() =>
    previewCharacterKey.value ? (characterMap.value[previewCharacterKey.value] ?? null) : null
  )

  // 登録済みコンポーネントの選択肢(選択中の ID が未登録なら、その旨を先頭に出す)
  const currentDefinition = computed(() => getCommentBubbleComponent(bubble.value.component))
  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    if (!currentDefinition.value)
      options[bubble.value.component] = {
        label: t('uiSettings.common.unregistered', { id: bubble.value.component }),
        invalid: true,
      }
    for (const set of Object.values(getCommentBubbleComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })
  const hasCharacter = computed(() => currentDefinition.value?.hasCharacter === true)

  // 更新関数
  const update = <K extends keyof CommentBubbleType>(field: K, value: CommentBubbleType[K]) => {
    updateItemSettings('commentBubble', { [field]: value })
  }

  // リセット関数
  const resetField = (field: keyof CommentBubbleType) => {
    update(field, CommentBubbleSchema.parse({})[field])
  }
</script>
