// src/editor/stores/composables/useDataMerge.test.ts
import { ref, toRaw } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import {
  AssetCategorySchemaMap,
  assetCategory,
  DataCategoryType,
  eventCategory,
  EventCategorySchemaMap,
  OmikujiDataSchema,
  OmikujiDataType,
} from '@/types/OmikujiData'
import { CategoryImportConfig, ImportPreview } from '@/editor/types'
import { APP_VERSION, DATA_VERSION } from '@/version'
import type { ParseIssue } from '@/types/core/ParseIssues'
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

    const { mergeDataSets } = useDataMerge(data, hasChanged, ref([]))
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

    const { mergeDataSets } = useDataMerge(data, hasChanged, ref([]))
    const result = mergeDataSets(createImportedData(), createPreview('comments'))

    expect(result).toBe(true)
    expect('__testUndefined' in data.value.ui.settings).toBe(true)
  })

  it('未編集のデータでも部分マージできる', () => {
    const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
    const hasChanged = ref(false)

    const { mergeDataSets } = useDataMerge(data, hasChanged, ref([]))
    const result = mergeDataSets(createImportedData(), createPreview('comments'))

    expect(result).toBe(true)
    expect(data.value.events.comments).toHaveLength(1)
  })
})

describe('useDataMerge (assets の order)', () => {
  it('部分マージ後の order は、既存 → 取り込みの順で重複なく振り直される', () => {
    const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
    const hasChanged = ref(false)
    const keyedAsset = (key: string, order: number) => ({
      ...AssetCategorySchemaMap.placeholders.parse({ key }),
      order,
    })
    data.value.assets.placeholders = { a: keyedAsset('a', 1), b: keyedAsset('b', 2) }

    const imported = createImportedData()
    imported.assets.placeholders = { x: keyedAsset('x', 1), y: keyedAsset('y', 2) }

    const { mergeDataSets } = useDataMerge(data, hasChanged, ref([]))
    expect(mergeDataSets(imported, createPreview('placeholders'))).toBe(true)

    const merged = Object.values(data.value.assets.placeholders)
    expect(merged.map((item) => [item.key, item.order])).toEqual([
      ['a', 1],
      ['b', 2],
      ['x', 3],
      ['y', 4],
    ])
  })
})

describe('useDataMerge (参照の維持)', () => {
  it('マージしても data の参照は差し替えない(表示位置のリセットを起こさない)', () => {
    const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
    const before = data.value
    const { mergeDataSets } = useDataMerge(data, ref(false), ref([]))

    expect(mergeDataSets(createImportedData(), createPreview('comments'))).toBe(true)
    expect(data.value).toBe(before)
    expect(data.value.events.comments).toHaveLength(1)
  })
})

describe('useDataMerge (issues の引き継ぎ)', () => {
  it('取り込んだカテゴリの issues だけを loadIssues に追加する', () => {
    const loadIssues = ref<ParseIssue[]>([])
    const { mergeDataSets } = useDataMerge(ref(createImportedData()), ref(false), loadIssues)
    const issue = (category: string): ParseIssue => ({
      category,
      key: 0,
      path: [],
      action: 'dropped',
      reason: '',
      raw: null,
    })
    const source = [issue('events.comments'), issue('events.comments.trigger'), issue('events.timers')]

    expect(mergeDataSets(createImportedData(), createPreview('comments'), source)).toBe(true)
    expect(loadIssues.value.map((i) => i.category)).toEqual(['events.comments', 'events.comments.trigger'])
  })
})
