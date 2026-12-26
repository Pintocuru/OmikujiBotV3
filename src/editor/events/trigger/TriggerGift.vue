<!-- src/editor/events/trigger/TriggerGift.vue -->
<template>
  <SettingItem
    icon="Gift"
    labelKey="triggerGift.label"
    descriptionKey="triggerGift.description"
    infoKey="triggerGift.info"
    :infoUrl="TRIGGER_CHECKER_GIFT_HELP_URL"
  >
    <!-- ギフトの種類(空 = 種類を問わない) -->
    <p class="mb-1 text-xs opacity-70">{{ t('triggerGift.kindsLabel') }}</p>
    <div class="mb-3">
      <IconCheckGroup
        v-model="selectedKinds"
        i18n-prefix="triggerGift.kinds"
        :icons="giftKindIcons"
        :keys="giftKinds"
        color="secondary"
      />
    </div>

    <!-- 金額の段階(有料ギフトにだけ効く) -->
    <p class="mb-1 text-xs opacity-70">{{ t('triggerGift.tiersLabel') }}</p>
    <div class="flex flex-wrap gap-2">
      <button
        v-for="condition in giftConditions"
        :key="condition"
        type="button"
        :aria-pressed="(modelValue ?? []).includes(condition)"
        @click="toggleOption(condition)"
        class="badge cursor-pointer badge-sm select-none"
        :class="(modelValue ?? []).includes(condition) ? 'badge-secondary' : 'badge-ghost'"
      >
        {{ condition === 'all' ? t('triggerGift.conditions.all.label') : giftConditionMap[condition] }}
      </button>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { GiftConditionType, GiftKindType, giftConditions, giftKinds } from '@/types/engine/trigger'
  import { giftConditionMap } from '@/maps/engine/trigger'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import IconCheckGroup from '@/editor/parts/IconCheckGroup.vue'
  import { TRIGGER_CHECKER_GIFT_HELP_URL } from '@/editor/constants/docsUrl'

  const { t } = useI18n()

  const props = defineProps<{
    modelValue?: GiftConditionType[] // 金額の段階(gift)
    kinds?: GiftKindType[] // ギフトの種類(giftKinds)
  }>()

  const emit = defineEmits<{
    'update:modelValue': [value: GiftConditionType[]]
    'update:kinds': [value: GiftKindType[]]
  }>()

  const giftKindIcons: Record<GiftKindType, LucideIconName> = {
    paid: 'Coins',
    free: 'Gift',
    member: 'Star',
  }

  const selectedKinds = computed<GiftKindType[]>({
    get: () => props.kinds ?? [],
    set: (value) => emit('update:kinds', value),
  })

  // 金額の段階の切り替え
  const toggleOption = (value: GiftConditionType) => {
    const current = props.modelValue ?? []
    emit(
      'update:modelValue',
      current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
    )
  }
</script>
