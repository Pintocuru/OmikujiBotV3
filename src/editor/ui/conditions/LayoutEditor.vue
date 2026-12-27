<!-- src/editor/ui/conditions/LayoutEditor.vue -->
<template>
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
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import type { UiLayoutType } from '@/types/OmikujiData'
  import { getRegisteredLayoutGroups } from '@/ui/uiRegistry'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'

  const { t } = useI18n()

  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)

  const layout = computed(() => data.value.ui.layout)
  const availableLayoutGroups = getRegisteredLayoutGroups()

  const updateLayout = (key: UiLayoutType) => omikujiStore.updateUi({ layout: key })
</script>
