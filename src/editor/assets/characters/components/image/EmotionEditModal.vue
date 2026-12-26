<!-- src/editor/assets/characters/components/image/EmotionEditModal.vue -->
<template>
  <BaseEditDialog
    ref="baseDialog"
    :title="t('characterImage.editModal.title')"
    icon="Smile"
    persistent
    :help-title="t('characterImage.help.title')"
    @save="handleSave"
  >
    <template #help>
      <ImageSettingsInfo />
    </template>
    <div v-if="draftKey && draftItem" class="flex-1 min-h-0 overflow-y-auto space-y-3 pr-1">
      <EmotionImageItem
        :emotion-key="draftKey"
        :label="draftItem.label ?? ''"
        :key-locked="originalKey === 'default'"
        :renamed="draftKey !== originalKey"
        :validate-key="validateKey"
        @update:label="updateLabel"
        @rename="updateKey"
      />
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <EmotionLayerEditor
          :src="draftItem.src"
          :emotion-key="draftKey"
          :selected-item-key="selectedItemKey ?? ''"
          @update:src="updateSrc"
        />
        <!-- レイヤーが増えても、合成プレビューを見ながら調整できるように固定する -->
        <EmotionAnimationEditor
          class="sm:sticky sm:top-0 sm:self-start"
          :emotion-key="draftKey"
          :src="draftItem.src"
          :animation="draftItem.animation"
          @update:animation="updateAnimation"
        />
      </div>
    </div>
  </BaseEditDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref } from 'vue'
  import type { CharacterImageSetType, CharacterImageType } from '@/types/OmikujiData'
  import EmotionImageItem from './EmotionImageItem.vue'
  import EmotionLayerEditor from './EmotionLayerEditor.vue'
  import EmotionAnimationEditor from './EmotionAnimationEditor.vue'
  import BaseEditDialog from '@/editor/parts/BaseEditDialog.vue'
  import ImageSettingsInfo from './ImageSettingsInfo.vue'
  import { useEmotionDraft } from './composables/useEmotionDraft'
  import { validateEmotionKey } from './composables/emotionOperations'

  const { t } = useI18n()

  const props = defineProps<{
    modelValue: CharacterImageSetType
    selectedItemKey: string | null
  }>()

  // 保存は編集した1キーぶんだけ(キーを変えたときは oldKey → newKey の付け替え)。追加・削除・複製は一覧側(EmotionGrid)の即時操作
  const emit = defineEmits<{
    update: [oldKey: string, newKey: string, value: CharacterImageType]
  }>()

  const baseDialog = ref<InstanceType<typeof BaseEditDialog> | null>(null)

  const { originalKey, draftKey, draftItem, initDraft, updateKey, updateSrc, updateLabel, updateAnimation } =
    useEmotionDraft(() => props.modelValue)

  const validateKey = (input: string) => validateEmotionKey(props.modelValue, originalKey.value ?? '', input)

  const handleSave = () => {
    if (!originalKey.value || !draftKey.value || !draftItem.value) return
    emit('update', originalKey.value, draftKey.value, { ...draftItem.value })
  }

  const showModal = (key: string) => {
    initDraft(key)
    baseDialog.value?.showModal()
  }

  defineExpose({ showModal })
</script>
