<!-- src/ui/game/GameRanking/editor/GameRankingEditor.vue -->
<template>
  <!-- ランキングプレビュー -->
  <HudPreview>
    <GameRankingSelector
      :rankingMessages="previewMessages"
      :settings="ranking"
      :fontFamily="fontFamily"
      editorPreview
    />

    <template #hud>
      <IconButton
        action="add"
        tooltip-position="left"
        tip-key="uiSettings.gameRanking.preview.add"
        @click="addPreviewMessage"
      />
      <IconButton
        action="clear"
        tooltip-position="left"
        tip-key="uiSettings.gameRanking.preview.clear"
        @click="clearPreviewMessages"
      />
    </template>
  </HudPreview>

  <!-- コンポーネント選択 -->
  <DisplayStyleSelector
    :modelValue="ranking.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />

  <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
    <!-- 順位のソート -->
    <SettingItem labelKey="uiSettings.gameRanking.sortOrder.label" layout="vertical">
      <div class="flex flex-wrap gap-2">
        <div
          v-for="key in rankingSortOrders"
          :key="key"
          class="badge badge-lg cursor-pointer whitespace-nowrap"
          :class="ranking.sortOrder === key ? 'badge-primary' : 'badge-outline'"
          @click="update('sortOrder', key)"
        >
          {{ t(`uiSettings.gameRanking.sortOrder.options.${key}`) }}
        </div>
      </div>
    </SettingItem>

    <!-- 表示するランキング数 -->
    <SettingItem
      labelKey="uiSettings.gameRanking.limit.label"
      descriptionKey="uiSettings.gameRanking.limit.description"
      layout="vertical"
    >
      <input
        type="number"
        min="1"
        max="20"
        class="input w-24"
        :value="ranking.limit"
        @input="(e) => update('limit', Number((e.target as HTMLInputElement).value))"
      />
    </SettingItem>

    <!-- ユーザーごとの重複 -->
    <SettingItem
      labelKey="uiSettings.gameRanking.uniqueUser.label"
      descriptionKey="uiSettings.gameRanking.uniqueUser.description"
      layout="vertical"
    >
      <input
        type="checkbox"
        class="toggle toggle-primary"
        :checked="ranking.uniqueUser"
        @change="(e) => update('uniqueUser', (e.target as HTMLInputElement).checked)"
      />
    </SettingItem>
  </div>

  <!-- カラー設定 -->
  <SettingItem labelKey="uiSettings.common.color.label">
    <ColorPicker :modelValue="ranking.color" @update:modelValue="(val) => update('color', val)" />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { GameRankingType, rankingSortOrders } from '@/types/ui/game/GameRankingSchema'
  import type { BotMessageRankingType } from '@/types/generator'
  import { generateDummyMessages } from '@/common/MockUser/MockGenerators'
  // add / clear の積み上げと切り替えは MockBot 共通部品を使う(文言は既存 common 流用)
  import { usePreviewBotMessages, type PreviewPreset } from '@/common/MockBot'
  import { getGameRankingComponent, getGameRankingComponentSets } from '@/ui/game/GameRanking/GameRankingRegistry'
  import { GameRankingSchema } from '@/types/ui/game/GameRankingSchema'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import GameRankingSelector from '@/ui/game/GameRanking/GameRankingSelector.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import ColorPicker from '@/editor/parts/ColorPicker/ColorPicker.vue'
  import IconButton from '@/editor/parts/IconButton.vue'

  const { t } = useI18n()

  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const fontFamily = computed(() => data.value.ui.fontFamily)
  const locale = computed(() => data.value.settings.editor.locale)

  const ranking = computed(() => GameRankingSchema.parse(data.value.ui.settings.gameRanking ?? {}))

  // 登録済みコンポーネントの選択肢(選択中の ID が未登録なら、その旨を先頭に出す)
  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = ranking.value.component
    if (!getGameRankingComponent(currentId))
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    for (const set of Object.values(getGameRankingComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })

  // プレビュー用のダミーデータ(エディターだけで持つ。本番の配信画面には入れない)
  const PREVIEW_MAX = 50

  // ダミーを1件作る(文言は既存の MockUser common 流用のまま)
  const build = (_preset: PreviewPreset, _seq: number): BotMessageRankingType[] =>
    generateDummyMessages({ limit: 1 }, locale.value)

  const {
    current: previewMessages,
    add: addPreviewMessage,
    clear: clearPreviewMessages,
    set: setPreviewMessages,
  } = usePreviewBotMessages<BotMessageRankingType>(build, { max: PREVIEW_MAX })

  // 初期表示
  setPreviewMessages(generateDummyMessages({ limit: ranking.value.limit }, locale.value))

  watch(locale, (nextLocale) => {
    if (previewMessages.value.length > 0) {
      setPreviewMessages(
        generateDummyMessages({ limit: Math.max(ranking.value.limit, previewMessages.value.length) }, nextLocale)
      )
    }
  })

  // 表示件数を増やしたとき、足りない分のダミーを補う(空にした状態のときは補わない)
  watch(
    () => ranking.value.limit,
    (limit, prevLimit) => {
      const shortage = limit - previewMessages.value.length
      if (limit > prevLimit && previewMessages.value.length > 0 && shortage > 0) {
        setPreviewMessages([...previewMessages.value, ...generateDummyMessages({ limit: shortage }, locale.value)])
      }
    }
  )

  // 更新関数
  const update = <K extends keyof GameRankingType>(field: K, value: GameRankingType[K]) => {
    updateItemSettings('gameRanking', { [field]: value })
  }
</script>
