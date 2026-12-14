<!-- src/editor/assets/mikuji/condition/OmikujiConditionEditor.vue -->
<template>
  <div class="space-y-4">
    <!-- 追加発動条件の有効化 -->
    <SettingItem
      icon="Filter"
      labelKey="omikujiItem.priority.criteria.label"
      descriptionKey="omikujiItem.priority.criteria.description"
    >
      <label class="label cursor-pointer gap-2">
        <input
          type="checkbox"
          class="toggle toggle-primary"
          :checked="hasCriteria"
          @change="setCriteriaEnabled(($event.target as HTMLInputElement).checked)"
        />
        <span class="label-text">{{ t('omikujiItem.priority.enable') }}</span>
      </label>
    </SettingItem>

    <!-- 優先度 -->
    <template v-if="hasCriteria">
      <SubSectionHeader
        icon="Filter"
        titleKey="omikujiItem.priority.sectionTitle"
        descriptionKey="omikujiItem.priority.sectionDescription"
      />

      <SettingItem
        icon="Crown"
        labelKey="omikujiItem.priority.priority.label"
        descriptionKey="omikujiItem.priority.priority.description"
      >
        <label class="label cursor-pointer gap-2">
          <input
            type="checkbox"
            class="toggle toggle-primary"
            :checked="isPriority"
            @change="setPriority(($event.target as HTMLInputElement).checked)"
          />
          <span class="label-text">
            {{
              isPriority
                ? t('omikujiItem.priority.priorityEnabledMessage')
                : t('omikujiItem.priority.priorityDisabledMessage')
            }}
          </span>
        </label>
      </SettingItem>

      <!-- 発動条件 -->
      <OmikujiConditionCriteria :omikujiItem="omikujiItem" @update="emit('update', $event)" />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { OmikujiItemType } from '@/types/OmikujiData/'
  import OmikujiConditionCriteria from './OmikujiConditionCriteria.vue'
  import SubSectionHeader from '@/editor/parts/SubSectionHeader.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { useOmikujiLottery } from '../composables/useOmikujiLottery'

  const props = defineProps<{ omikujiItem: OmikujiItemType }>()
  const emit = defineEmits<{ update: [item: OmikujiItemType] }>()
  const { t } = useI18n()

  const { hasCriteria, isPriority, setCriteriaEnabled, setPriority } = useOmikujiLottery(
    () => props.omikujiItem,
    (i) => emit('update', i)
  )
</script>
