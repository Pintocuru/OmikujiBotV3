// src/editor/parts/MessageTextDialog/composables/usePlaceholderEditor.ts
import { computed, ref, type Ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PlaceholderType } from '@/types/OmikujiData'
import { useGetAssetData } from '@/editor/stores/useGetAssetData'
import { defaultPlaceholderMap } from '@/maps/engine/placeholder/DefaultPlaceholderMap'
import { defaultPlaceholderLabel } from '@/types/engine'

const PLACEHOLDER_PATTERN = /<<([^>]+)>>/g
const PLACEHOLDER_ID_PATTERN = /^[a-zA-Z0-9_]+$/

export function usePlaceholderEditor(draftText: Ref<string>) {
  const { t } = useI18n()
  const { getAssets } = useGetAssetData()

  const expandedKeys = ref<Set<string>>(new Set())

  // data.placeholders のマップ（isPlaceholder=false なら空）
  const placeholderMap = computed<Record<string, PlaceholderType>>(() => {
    return getAssets('placeholders')
  })

  // デフォルトプレースホルダー一覧
  const defaultPlaceholderList = computed(() => {
    return defaultPlaceholderLabel.map((key) => ({
      key,
      label: t(`mapText.defaultPlaceholder.${key}.label`),
      short: t(`mapText.defaultPlaceholder.${key}.short`),
      slot: defaultPlaceholderMap[key],
    }))
  })

  // ユーザー定義プレースホルダー（isPlaceholder=true のみ）
  const sortedUserPlaceholders = computed(() => {
    const used = usedKeys.value
    return Object.values(placeholderMap.value).sort((a, b) => {
      const aUsed = used.has(a.key)
      const bUsed = used.has(b.key)
      if (aUsed !== bUsed) return aUsed ? -1 : 1
      return a.key.localeCompare(b.key)
    })
  })

  // テキスト内で使用中のキー
  const usedKeys = computed<Set<string>>(() => {
    const set = new Set<string>()
    for (const match of draftText.value.matchAll(PLACEHOLDER_PATTERN)) {
      const k = match[1]?.trim()
      if (k && PLACEHOLDER_ID_PATTERN.test(k)) set.add(k)
    }
    return set
  })

  // キー展開トグル
  const togglePlaceholder = (key: string) => {
    const s = new Set(expandedKeys.value)
    if (s.has(key)) s.delete(key)
    else s.add(key)
    expandedKeys.value = s
  }

  return {
    expandedKeys,
    defaultPlaceholderList,
    sortedUserPlaceholders,
    usedKeys,
    togglePlaceholder,
  }
}
