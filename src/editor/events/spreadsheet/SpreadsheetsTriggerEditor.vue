<!-- src/editor/events/spreadsheet/SpreadsheetsTriggerEditor.vue -->
<template>
  <SettingItem icon="Table" labelKey="spreadsheetsTrigger.urlLabel" descriptionKey="spreadsheetsTrigger.urlDescription">
    <input
      type="url"
      class="input input-sm w-full"
      :value="modelValue.url"
      placeholder="https://docs.google.com/spreadsheets/d/..."
      @change="set('url', ($event.target as HTMLInputElement).value.trim())"
    />
    <p class="text-xs text-warning mt-1">{{ t('spreadsheetsTrigger.shareNotice') }}</p>
  </SettingItem>

  <SettingItem
    icon="FileText"
    labelKey="spreadsheetsTrigger.sheetNameLabel"
    descriptionKey="spreadsheetsTrigger.sheetNameDescription"
  >
    <input
      type="text"
      class="input input-sm w-full"
      :value="modelValue.sheetName"
      @change="set('sheetName', ($event.target as HTMLInputElement).value)"
    />
  </SettingItem>

  <SettingItem
    icon="ListOrdered"
    labelKey="spreadsheetsTrigger.columnsLabel"
    descriptionKey="spreadsheetsTrigger.columnsDescription"
  >
    <div class="flex flex-col gap-1">
      <label v-for="(key, index) in columnKeys" :key="key" class="flex items-center gap-2">
        <code class="w-24">&lt;&lt;sheet{{ index + 1 }}&gt;&gt;</code>
        <input
          type="number"
          min="0"
          max="200"
          class="input input-sm w-24"
          :value="modelValue[key]"
          @change="set(key, Number(($event.target as HTMLInputElement).value))"
        />
      </label>
    </div>
  </SettingItem>

  <div class="flex flex-col gap-2">
    <button type="button" class="btn btn-sm btn-primary" :disabled="testing" @click="test">
      {{ t('spreadsheetsTrigger.testButton') }}
    </button>
    <p v-if="result" class="text-sm whitespace-pre-wrap" :class="result.ok ? 'text-success' : 'text-error'">
      {{ result.text }}
    </p>
  </div>
</template>

<script setup lang="ts">
  import { ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { fetchSheetRows, SheetError } from '@/common/GoogleSheet/googleSheet'
  import { SpreadsheetsTriggerType } from '@/types/OmikujiData'

  const columnKeys = ['column1', 'column2', 'column3', 'column4', 'column5'] as const

  const { t } = useI18n()
  const props = defineProps<{
    modelValue: SpreadsheetsTriggerType
    selectedItemKey: string | null
  }>()

  const { updateEventProperty } = useOmikujiStore()

  const set = <K extends keyof SpreadsheetsTriggerType>(key: K, value: SpreadsheetsTriggerType[K]) => {
    if (!props.selectedItemKey) return
    updateEventProperty('spreadsheets', props.selectedItemKey, 'trigger', { ...props.modelValue, [key]: value })
  }

  const testing = ref(false)
  const result = ref<{ ok: boolean; text: string } | null>(null)

  // 別のイベントや設定に変えたら、前の結果は消す
  watch([() => props.selectedItemKey, () => props.modelValue.url, () => props.modelValue.sheetName], () => {
    result.value = null
  })

  const test = async () => {
    const source = { url: props.modelValue.url, sheetName: props.modelValue.sheetName }
    testing.value = true
    result.value = null
    try {
      const rows = await fetchSheetRows(source)
      const last = rows.at(-1)?.join(' | ') ?? '-'
      result.value = { ok: true, text: t('spreadsheetsTrigger.testSuccess', { count: rows.length, last }) }
    } catch (error) {
      const reason = error instanceof SheetError ? error.reason : 'response'
      const detail = error instanceof SheetError ? error.detail : String(error)
      result.value = { ok: false, text: `${t(`spreadsheetsTrigger.error_${reason}`)}\n${detail}` }
    } finally {
      testing.value = false
    }
  }
</script>
