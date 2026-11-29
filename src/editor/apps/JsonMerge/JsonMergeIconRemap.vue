<!-- src/editor/apps/JsonMerge/JsonMergeIconRemap.vue -->
<template>
  <SettingItem
    icon="Image"
    :label="t('jsonMerge.icons.title')"
    :description="t('jsonMerge.icons.description')"
    layout="vertical"
  >
    <div class="space-y-2">
      <div v-if="iconRemaps.length === 0" class="text-sm text-base-content/60">
        {{ t('jsonMerge.icons.empty') }}
      </div>

      <div v-for="(remap, index) in iconRemaps" :key="index" class="space-y-1">
        <div class="flex items-center gap-2">
          <select
            class="select select-sm select-bordered w-full"
            :value="remap.fromKey"
            @change="setKey(index, 'fromKey', ($event.target as HTMLSelectElement).value)"
          >
            <option value="">{{ t('jsonMerge.icons.chooseIcon') }}</option>
            <option v-for="key in characterEmotions" :key="key" :value="key">
              {{ t(`mapText.characterEmotion.${key}.label`) }}
            </option>
          </select>
          <ArrowRight class="w-4 h-4 shrink-0 text-base-content/60" />
          <select
            class="select select-sm select-bordered w-full"
            :value="remap.toKey"
            @change="setKey(index, 'toKey', ($event.target as HTMLSelectElement).value)"
          >
            <option value="">{{ t('jsonMerge.icons.chooseIcon') }}</option>
            <option v-for="key in characterEmotions" :key="key" :value="key">
              {{ t(`mapText.characterEmotion.${key}.label`) }}
            </option>
          </select>
          <span class="tooltip tooltip-top" :data-tip="t('jsonMerge.icons.remove')">
            <button
              type="button"
              class="btn btn-sm btn-error btn-square"
              :aria-label="t('jsonMerge.icons.remove')"
              @click="removeRemap(index)"
            >
              <X class="w-4 h-4" />
            </button>
          </span>
        </div>
        <!-- ビルドは「元」「新」が両方あるものだけ適用する -->
        <p v-if="!remap.fromKey || !remap.toKey" class="text-xs text-warning">
          {{ t('jsonMerge.icons.incomplete') }}
        </p>
      </div>

      <button type="button" class="btn btn-sm btn-secondary gap-2" @click="addRemap">
        <Plus class="w-4 h-4" />
        {{ t('jsonMerge.icons.add') }}
      </button>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ArrowRight, Plus, X } from '@lucide/vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { characterEmotions, type JsonMergeIconRemapType } from '@/types/OmikujiData'

  const props = defineProps<{
    iconRemaps: JsonMergeIconRemapType[]
  }>()

  const emit = defineEmits<{
    update: [iconRemaps: JsonMergeIconRemapType[]]
  }>()

  const { t } = useI18n()

  const setKey = (index: number, field: 'fromKey' | 'toKey', value: string) => {
    emit(
      'update',
      props.iconRemaps.map((remap, i) => (i === index ? { ...remap, [field]: value } : remap))
    )
  }

  const addRemap = () => emit('update', [...props.iconRemaps, { fromKey: '', toKey: '' }])

  const removeRemap = (index: number) =>
    emit(
      'update',
      props.iconRemaps.filter((_, i) => i !== index)
    )
</script>
