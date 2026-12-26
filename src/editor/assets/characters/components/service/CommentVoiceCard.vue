<!-- src/editor/assets/characters/components/service/CommentVoiceCard.vue -->
<!-- BOTコメント表現の要約(表示方法・枠・表示用画像)。編集はダイアログで行い、入力は即時に反映される -->
<template>
  <SettingItem icon="Send" layout="vertical" labelKey="characterService.voice.label" show-edit @edit="editOpen = true">
    <div class="flex flex-col gap-4 p-2">
      <div class="flex flex-wrap items-center gap-2">
        <span class="badge badge-primary">{{ t(`mapText.displayMode.${currentOption.mode}.label`) }}</span>

        <!-- 枠と画像は、わんコメへ投稿するときだけ意味がある -->
        <template v-if="currentOption.mode === 'comment'">
          <span v-if="currentOption.frameId" class="min-w-0 truncate text-xs text-base-content/60">
            {{ t('characterService.voice.frameLabel') }}: <span class="font-mono">{{ currentOption.frameId }}</span>
          </span>
          <img v-if="currentOption.imageBase64" :src="currentOption.imageBase64" alt="" class="h-6 w-6 rounded" />
        </template>
      </div>
    </div>
  </SettingItem>

  <BaseDialog v-model:open="editOpen" icon="Send" :title="t('characterService.voice.label')" size="3xl">
    <CommentVoiceSettings
      :modelValue="currentOption"
      :backgroundColor="backgroundColor"
      :onUpdate="(value) => emit('update:modelValue', value)"
    />
  </BaseDialog>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { DisplayOptionSchema, type DisplayOptionType } from '@/types/OmikujiData'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import CommentVoiceSettings from './CommentVoiceSettings.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'

  const props = defineProps<{
    modelValue?: DisplayOptionType
    backgroundColor?: string /** 表示用画像のプレビュー背景に使う、キャラクターの背景色 */
  }>()

  const emit = defineEmits<{ 'update:modelValue': [value: DisplayOptionType] }>()

  const { t } = useI18n()

  const currentOption = computed(() => props.modelValue ?? DisplayOptionSchema.parse({}))

  const editOpen = ref(false)
</script>
