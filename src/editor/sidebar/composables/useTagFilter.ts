// src/editor/sidebar/composables/useTagFilter.ts
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { assetCategory, eventCategory } from '@/types/OmikujiData'
import type { BaseRecordType } from '@/types/core'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'

/** 「タグなし」(タグが1つも付いていない項目)を選ぶときの値 */
export const TAG_FILTER_NONE = '__none__'

/**
 * 選択中タグに該当するか。selectedTag が null なら全件該当
 */
export const matchesTagFilter = (selectedTag: string | null, tags: string[] | undefined): boolean => {
  if (selectedTag === null) return true
  if (selectedTag === TAG_FILTER_NONE) return (tags ?? []).length === 0
  return (tags ?? []).includes(selectedTag)
}

/**
 * サイドバーのタグ絞り込み。全カテゴリ共通・1タグのみ・保存しない
 *
 * - 状態はモジュールスコープの ref。localStorage やデータJSONには入れないので、
 *   エディターを閉じる(ページを離れる/再読み込みする)と自然に解除された状態から始まる
 * - 該当しない項目は「薄表示」の目印だけで、開く・ドラッグは制限しない
 */
const selectedTag = ref<string | null>(null)

export const useTagFilter = () => {
  const { data } = storeToRefs(useOmikujiStore())

  // events + assets の全レコード(絞り込みの対象と件数の元)。useTagSuggestions と同じ範囲
  const allRecords = computed<BaseRecordType[]>(() => {
    const records: BaseRecordType[] = []
    for (const c of eventCategory) records.push(...(data.value.events[c] as BaseRecordType[]))
    for (const c of assetCategory) records.push(...(Object.values(data.value.assets[c]) as BaseRecordType[]))
    return records
  })

  const totalCount = computed(() => allRecords.value.length)
  const matchedCount = computed(
    () => allRecords.value.filter((item) => matchesTagFilter(selectedTag.value, item.tags)).length
  )

  /** 薄表示にする項目か(操作は通常どおり行える) */
  const isDimmed = (item: { tags?: string[] }) =>
    selectedTag.value !== null && !matchesTagFilter(selectedTag.value, item.tags)

  const setTag = (tag: string) => {
    selectedTag.value = tag
  }
  const clearTag = () => {
    selectedTag.value = null
  }

  // 選択中タグの付いた項目が 0 件になったら自動解除(静かに全件薄表示のままにしない)
  watch(matchedCount, (count) => {
    if (selectedTag.value !== null && count === 0) selectedTag.value = null
  })

  return { selectedTag, totalCount, matchedCount, isDimmed, setTag, clearTag }
}
