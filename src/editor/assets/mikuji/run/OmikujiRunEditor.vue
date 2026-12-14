<!-- src/editor/assets/mikuji/item/OmikujiItemEditor.vue -->
<template>
  <div class="space-y-4">
    <!-- 実行内容 -->
    <!-- TODO: description の i18n を実装 -->
    <SettingItem
      icon="Zap"
      v-if="shouldShowKindSelector"
      description="おみくじ当選後の処理"
      labelKey="omikujiItem.editor.kind.label"
    >
      <div class="flex flex-wrap gap-2">
        <span
          v-for="key in omikujiItemKinds"
          :key="key"
          class="badge cursor-pointer select-none"
          :class="omikujiItem.kind === key ? 'badge-primary' : 'badge-ghost'"
          @click="updateKind(key)"
        >
          {{ t(`mapText.omikujiItemKind.${key}.label`) }}
        </span>
      </div>
    </SettingItem>

    <!-- シナリオ選択 -->
    <OmikujiRunScenario v-if="!isControlItem(omikujiItem)" :omikujiItem="omikujiItem" @update="updateItem" />

    <!-- 制御 -->
    <template v-else>
      <!-- control のコマンド選択 (control のみ) -->
      <!-- TODO: description の i18n を実装 -->
      <SettingItem
        icon="SlidersHorizontal"
        labelKey="omikujiItem.editor.command.label"
        description="次のみくじ箱を行うか"
      >
        <div class="flex flex-wrap gap-2">
          <span
            v-for="command in omikujiControlCommands"
            :key="command"
            class="badge cursor-pointer select-none"
            :class="omikujiItem.command === command ? 'badge-primary' : 'badge-ghost'"
            @click="updateCommand(command)"
          >
            {{ t(`mapText.omikujiControlCommand.${command}.label`) }}
          </span>
          <span class="text-xs opacity-70">{{ commandDescription }}</span>
        </div>
      </SettingItem>

      <!-- control の評価ブロック・通知設定 -->
      <OmikujiRunControl :item="omikujiItem" @update="updateItem" />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import {
    omikujiControlCommands,
    omikujiItemKinds,
    OmikujiControlCommand,
    OmikujiItemKind,
    OmikujiItemSchema,
    OmikujiItemType,
  } from '@/types/OmikujiData/'

  import SettingItem from '@/editor/parts/SettingItem.vue'
  import OmikujiRunScenario from './OmikujiRunScenario.vue'
  import OmikujiRunControl from './OmikujiRunControl.vue'

  const { t } = useI18n()

  const props = defineProps<{
    omikujiItem: OmikujiItemType
  }>()

  const emit = defineEmits<{
    update: [item: OmikujiItemType]
  }>()

  type ControlItem = Extract<OmikujiItemType, { kind: 'control' }>
  const isControlItem = (item: OmikujiItemType): item is ControlItem => item.kind === 'control'

  // 選択中の command の説明 (control の command 行でのみ描画される)
  const commandDescription = computed(() =>
    isControlItem(props.omikujiItem) ? t(`mapText.omikujiControlCommand.${props.omikujiItem.command}.description`) : ''
  )

  // アイテムのプロパティ更新
  const updateItemProperties = (properties: Record<string, unknown>) => {
    emit('update', {
      ...props.omikujiItem,
      ...properties,
    } as OmikujiItemType)
  }

  // アイテム全体の更新
  const updateItem = (item: OmikujiItemType) => {
    emit('update', item)
  }

  // kind変更
  // 新しい kind 固有のプロパティは既定値で補い、元のプロパティは保持する
  const updateKind = (kind: OmikujiItemKind) => {
    if (props.omikujiItem.kind === kind) return

    emit('update', {
      ...OmikujiItemSchema.parse({ ...props.omikujiItem, kind }),
      ...props.omikujiItem,
      kind,
    } as OmikujiItemType)
  }

  // control の command 変更
  const updateCommand = (command: OmikujiControlCommand) => {
    if (!isControlItem(props.omikujiItem)) return
    updateItemProperties({ command })
  }

  const shouldShowKindSelector = computed(() => omikujiItemKinds.length > 1)
</script>
