<!-- src/editor/assets/mikuji/item/OmikujiItemControlSettings.vue -->
<template>
  <!-- 評価ブロック {{ }} -->
  <SettingItem
    icon="ListChecks"
    labelKey="omikujiItem.control.label"
    descriptionKey="omikujiItem.control.description"
    infoKey="omikujiItem.control.info"
    :infoUrl="VARIABLE_PLACEHOLDER_HELP_URL"
  >
    <MessageTextDialog :modelValue="item.variable" @update:modelValue="updateVariable" />
  </SettingItem>

  <!-- 配信画面への通知 (タイトルが空なら出さない) -->
  <!-- TODO: description の i18n を実装 -->
  <SettingItem
    icon="Bell"
    labelKey="omikujiItem.control.notice.label"
    description="ジェネレーターの右下に表示するトースト"
  >
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap gap-2">
        <span
          v-for="kind in omikujiNoticeKinds"
          :key="kind"
          class="badge cursor-pointer select-none"
          :class="item.notice.kind === kind ? 'badge-primary' : 'badge-ghost'"
          @click="updateNotice({ kind })"
        >
          {{ t(`omikujiItem.control.notice.kind.${kind}`) }}
        </span>
      </div>
      <input
        type="text"
        class="input input-bordered input-sm w-full"
        :value="item.notice.title"
        :placeholder="t('omikujiItem.control.notice.titlePlaceholder')"
        @input="updateNotice({ title: ($event.target as HTMLInputElement).value })"
      />
      <input
        type="text"
        class="input input-bordered input-sm w-full"
        :value="item.notice.text"
        :placeholder="t('omikujiItem.control.notice.textPlaceholder')"
        @input="updateNotice({ text: ($event.target as HTMLInputElement).value })"
      />
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { OmikujiItemControlType, OmikujiNoticeType, omikujiNoticeKinds } from '@/types/OmikujiData/'

  import SettingItem from '@/editor/parts/SettingItem.vue'
  import MessageTextDialog from '@/editor/parts/MessageTextDialog/MessageTextDialog.vue'
  import { VARIABLE_PLACEHOLDER_HELP_URL } from '@/editor/constants/docsUrl'

  const { t } = useI18n()

  const props = defineProps<{
    item: OmikujiItemControlType
  }>()

  const emit = defineEmits<{
    update: [item: OmikujiItemControlType]
  }>()

  const updateVariable = (variable: string) => emit('update', { ...props.item, variable })

  const updateNotice = (patch: Partial<OmikujiNoticeType>) =>
    emit('update', { ...props.item, notice: { ...props.item.notice, ...patch } })
</script>
