<!-- src/editor/ui/conditions/LayoutEditor.vue -->
<template>
  <div class="flex flex-col gap-3">
    <SettingItem icon="LayoutGrid" labelKey="uiSettings.layout.label" descriptionKey="uiSettings.layout.description">
      <div class="flex flex-col gap-3">
        <section v-for="group in availableLayoutGroups" :key="group.category" class="flex flex-col gap-2">
          <p class="text-xs font-semibold opacity-70">{{ group.category }}</p>
          <div class="flex flex-wrap gap-2">
            <!-- 現在のエントリーポイントで登録済みのレイアウトのみ -->
            <button
              v-for="key in group.keys"
              :key="key"
              type="button"
              class="badge cursor-pointer select-none tooltip tooltip-top"
              :class="layout === key ? 'badge-accent text-accent-content' : 'badge-outline text-base-content'"
              :data-tip="t(`mapText.uiLayout.${key}.description`)"
              :aria-pressed="layout === key"
              @click="updateLayout(key)"
            >
              {{ t(`mapText.uiLayout.${key}.label`) }}
            </button>
          </div>
        </section>
      </div>
      <!-- 未登録のレイアウトは翻訳キーを出さず、データ不一致を表示 -->
      <template v-if="isLayoutAvailable">
        <p class="text-xs opacity-70 p-2">{{ t(`mapText.uiLayout.${layout}.description`) }}</p>
        <!-- このレイアウトに含まれる UI -->
        <div v-if="layoutUiKinds.length" class="flex flex-wrap gap-1 px-2 pb-2">
          <span v-for="kind in layoutUiKinds" :key="kind" class="badge badge-sm badge-outline">
            {{ t(`mapText.uiKind.${kind}.label`) }}
          </span>
        </div>
      </template>
      <p v-else class="text-xs text-error p-2">
        {{ t('uiSettings.layout.mismatch', { details: mismatchMessage }) }}
      </p>
    </SettingItem>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import type { UiLayoutType } from '@/types/OmikujiData'
  import { getRegisteredLayoutGroups, getRegisteredLayoutKeys } from '@/ui/uiRegistry'
  import { getLayoutUis } from '@/ui/uiLayoutMap'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import {
    formatBuildMismatchMessage,
    type BuildMismatchTranslate,
  } from '@/common/buildValidation/validateAgainstBuild'

  const { t } = useI18n()
  const translate: BuildMismatchTranslate = (key, values) => String(t(key, values ?? {}))

  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)

  const layout = computed(() => data.value.ui.layout)
  const availableLayoutGroups = getRegisteredLayoutGroups()
  const availableLayouts = getRegisteredLayoutKeys()
  const isLayoutAvailable = computed(() => availableLayouts.some((key) => key === layout.value))
  const layoutUiKinds = computed(() => getLayoutUis(layout.value) ?? [])
  const mismatchMessage = computed(() => formatBuildMismatchMessage([{ type: 'layout', key: layout.value }], translate))

  const updateLayout = (key: UiLayoutType) => omikujiStore.updateUi({ layout: key })
</script>
