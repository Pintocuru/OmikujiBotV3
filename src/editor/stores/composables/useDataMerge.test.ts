// src/editor/stores/composables/useDataMerge.test.ts
import { ref, toRaw } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import {
  assetCategory,
  DataCategoryType,
  eventCategory,
  EventCategorySchemaMap,
  OmikujiDataSchema,
  OmikujiDataType,
} from '@/types/OmikujiData'
import { CategoryImportConfig, ImportPreview } from '@/editor/types'
import { APP_VERSION, DATA_VERSION } from '@/version'
import { useDataMerge } from './useDataMerge'

// ビルド登録に依存する検証は対象外とし、マージ処理自体を見る
vi.mock('@/common/buildValidation/validateAgainstBuild', () => ({
  validateAgainstBuild: () => [],
  reportDataMismatch: vi.fn(),
}))

// 通知は window 前提のためテストでは止める
vi.mock('@/common/Notice/notify', () => ({
  notify: { success: vi.fn(), warning: vi.fn(), error: vi.fn(), info: vi.fn() },
}))

const disabledConfig: CategoryImportConfig = { enabled: false, mode: 'partial-merge', count: 0, conflicts: [] }

const createPreview = (enabledCategory: DataCategoryType): ImportPreview => {
  const recordCategories = {} as Record<DataCategoryType, CategoryImportConfig>
  for (const category of [...eventCategory, ...assetCategory]) {
    recordCategories[category] =
      category === enabledCategory
        ? { enabled: true, mode: 'partial-merge', count: 1, conflicts: [] }
        : { ...disabledConfig }
  }
  return { recordCategories, componentConfigs: {}, importOnlyComponents: [], totalItems: 1 }
}

const createImportedData = (): OmikujiDataType => {
  const imported = OmikujiDataSchema.parse({
    meta: { generatorName: 'omikuji-bot', generatorVersion: APP_VERSION, dataVersion: DATA_VERSION },
  })
  imported.events.comments = [EventCategorySchemaMap.comments.parse({})]
  return imported
}

describe('useDataMerge', () => {
  it('proxy が混入したデータでも部分マージできる', () => {
    const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
    const hasChanged = ref(false)

    // 通常の編集操作(updateEvent / updateItemSettings 等)のスプレッド代入を再現する。
    // これで生データ側にネストした reactive proxy が混入し、structuredClone(toRaw(...)) は失敗する。
    data.value.events.comments = [...data.value.events.comments]
    data.value.ui = { ...data.value.ui }
    expect(() => structuredClone(toRaw(data.value))).toThrow()

    const { mergeDataSets } = useDataMerge(data, hasChanged)
    const result = mergeDataSets(createImportedData(), createPreview('comments'))

    expect(result).toBe(true)
    expect(hasChanged.value).toBe(true)
    expect(data.value.events.comments).toHaveLength(1)
  })

  it('undefined の値を持つキーを保持したまま複製する', () => {
    const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
    const hasChanged = ref(false)

    // removeItemSetting と同様に undefined を入れる
    const settings = data.value.ui.settings as Record<string, unknown>
    settings['__testUndefined'] = undefined
    data.value.ui = { ...data.value.ui }

    const { mergeDataSets } = useDataMerge(data, hasChanged)
    const result = mergeDataSets(createImportedData(), createPreview('comments'))

    expect(result).toBe(true)
    expect('__testUndefined' in data.value.ui.settings).toBe(true)
  })

  it('未編集のデータでも部分マージできる', () => {
    const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
    const hasChanged = ref(false)

    const { mergeDataSets } = useDataMerge(data, hasChanged)
    const result = mergeDataSets(createImportedData(), createPreview('comments'))

    expect(result).toBe(true)
    expect(data.value.events.comments).toHaveLength(1)
  })
})
