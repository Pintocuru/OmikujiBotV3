// src/editor/parts/MessageTextDialog/composables/usePlaceholderEditor.ts
import { computed, Ref, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { PlaceholderSchema, PlaceholderType, handleNormalizedValues } from '@/types/OmikujiData'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { useGetAssetData } from '@/editor/stores/useGetAssetData'
import { defaultPlaceholderMap } from '@/maps/engine/placeholder/DefaultPlaceholderMap'
import { defaultPlaceholderLabel } from '@/types/engine'

const PLACEHOLDER_PATTERN = /<<([^>]+)>>/g
const PLACEHOLDER_ID_PATTERN = /^[a-zA-Z0-9_]+$/

export function usePlaceholderEditor(draftText: Ref<string>) {
  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { getAssets } = useGetAssetData()

  const showAddPlaceholder = ref(false)
  const newPlaceholderKey = ref('')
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

  // 新規作成できるキーか(形式が正しく、ユーザー定義・デフォルトのどれとも重複しない)
  const canCreatePlaceholder = computed(() => {
    const key = newPlaceholderKey.value.trim()
    return (
      PLACEHOLDER_ID_PATTERN.test(key) &&
      !(key in placeholderMap.value) &&
      !(defaultPlaceholderLabel as readonly string[]).includes(key)
    )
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

  // プレースホルダー値の更新
  const updatePlaceholderValue = (phKey: string, idx: number, e: Event) => {
    const ph = placeholderMap.value[phKey]
    if (!ph) return
    const vals = handleNormalizedValues(ph.values)
    vals[idx] = { ...vals[idx], content: (e.target as HTMLInputElement).value }
    omikujiStore.updateAsset('placeholders', phKey, { ...ph, values: vals })
  }

  const removePlaceholderValue = (phKey: string, idx: number) => {
    const ph = placeholderMap.value[phKey]
    if (!ph) return
    const vals = handleNormalizedValues(ph.values).filter((_, i) => i !== idx)
    omikujiStore.updateAsset('placeholders', phKey, {
      ...ph,
      values: vals.length ? vals : [{ weight: 1, content: '' }],
    })
  }

  const addPlaceholderValue = (phKey: string) => {
    const ph = placeholderMap.value[phKey]
    if (!ph) return
    const vals = handleNormalizedValues(ph.values)
    vals.push({ weight: 1, content: '' })
    omikujiStore.updateAsset('placeholders', phKey, { ...ph, values: vals })
  }

  // 新規プレースホルダー作成
  const createNewPlaceholder = () => {
    if (!canCreatePlaceholder.value) return
    const key = newPlaceholderKey.value.trim()
    const parsed = PlaceholderSchema.parse({ key, name: key })
    // 実際に付いたキーを使う(addAsset は戻り値で確定したキーを返す)
    const createdKey = omikujiStore.addAsset('placeholders', parsed)
    newPlaceholderKey.value = ''
    showAddPlaceholder.value = false
    expandedKeys.value = new Set([...expandedKeys.value, createdKey])
  }

  return {
    showAddPlaceholder,
    newPlaceholderKey,
    expandedKeys,
    defaultPlaceholderList,
    sortedUserPlaceholders,
    usedKeys,
    canCreatePlaceholder,
    togglePlaceholder,
    updatePlaceholderValue,
    removePlaceholderValue,
    addPlaceholderValue,
    createNewPlaceholder,
  }
}
