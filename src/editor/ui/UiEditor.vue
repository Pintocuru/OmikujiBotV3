<!-- src/editor/ui/UiEditor.vue -->
<template>
  <!-- セクションのタブ。スクロールしても隠れないよう上に貼り付ける(左右は外枠カードの p-4 の分だけ広げる) -->
  <div class="flex-wrap top-0 z-10 -mx-4 bg-base-200 p-4">
    <IconRadioGroup
      v-model="selectedSection"
      i18n-prefix="sectionTabs"
      :icons="tabIcons"
      :keys="tabSections"
      :i18n-base-of="i18nBaseOf"
      :compactThreshold="20"
    />
  </div>

  <!-- 各セクションのカード -->
  <SubSection
    v-for="sec in sections"
    :key="sec.section"
    :section-key="sec.section"
    :icon="sec.icon"
    :title-key="sec.labelKey"
    :description-key="sec.descriptionKey"
  >
    <component :is="sec.component" />
  </SubSection>
</template>

<script setup lang="ts">
  import { computed, markRaw, type Component } from 'vue'
  import type { ContentTab } from '@/editor/types/apps'
  import SubSection from '@/editor/parts/SubSection.vue'
  import IconRadioGroup from '@/editor/parts/IconRadioGroup.vue'
  import { useSectionTabs } from '@/editor/parts/composables/useSectionTabs'
  import { useVisibleUiKinds } from './useVisibleUiKinds'
  import LayoutEditor from './conditions/LayoutEditor.vue'
  import FontFamilyEditor from './common/FontFamilyEditor.vue'
  import UnusedUiSettingsEditor from './conditions/UnusedUiSettingsEditor.vue'
  import { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
  import { getRegisteredLayoutKeys } from '@/ui/uiRegistry'
  import { isDev } from '@/common/AppEnv'

  type UiEditorSection = {
    section: string
    icon: LucideIconName
    labelKey: string
    descriptionKey?: string
    component: Component
  }

  // 選択中レイアウトが使う UI のうち、main.ts で登録済みのものだけ表示
  const visibleUiKinds = useVisibleUiKinds()

  // 登録済みレイアウトが2つ以上あるときだけ、レイアウト選択を出す
  const hasMultipleLayouts = getRegisteredLayoutKeys().length >= 2

  // セクション定義(表示順)。タブはここから生成する
  const sections = computed<UiEditorSection[]>(() => [
    ...visibleUiKinds.value.map(({ kind, entry }) => ({
      section: kind,
      icon: entry.icon,
      labelKey: `mapText.uiKind.${kind}.label`,
      descriptionKey: `mapText.uiKind.${kind}.description`,
      component: entry.component!, // useVisibleUiKinds が設定画面のある UI だけに絞っている
    })),
    {
      section: 'commonStyle',
      icon: 'Palette' as const,
      labelKey: 'uiSettings.editorSections.common.label',
      descriptionKey: 'uiSettings.editorSections.common.description',
      component: markRaw(FontFamilyEditor),
    },
    // レイアウト選択: 登録済みレイアウトが2つ以上のとき
    ...(hasMultipleLayouts
      ? [
          {
            section: 'dev',
            icon: 'LayoutGrid' as const,
            labelKey: 'uiSettings.editorSections.layout.label',
            descriptionKey: 'uiSettings.editorSections.layout.description',
            component: markRaw(LayoutEditor),
          },
        ]
      : []),
    // 開発時:  未使用UIの整理
    ...(isDev
      ? [
          {
            section: 'dev',
            icon: 'LayoutGrid' as const,
            labelKey: 'shell.contentTabs.dev',
            component: markRaw(UnusedUiSettingsEditor),
          },
        ]
      : []),
  ])

  // タブ。dev が 2 カードなので section が重複した分は重複排除する
  const tabs = computed<ContentTab[]>(() => {
    const seen = new Set<string>()
    return sections.value
      .filter((sec) => (seen.has(sec.section) ? false : seen.add(sec.section)))
      .map(({ section, icon, labelKey }): ContentTab => ({ section, icon, labelKey }))
  })

  const { selectedSection, tabSections, tabIcons, i18nBaseOf } = useSectionTabs(tabs)
</script>
