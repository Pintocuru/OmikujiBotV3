// src/editor/helpers/JsonEditor/useJsonEditSession.ts
// JSON直接編集ダイアログ1回分の状態: テキスト・検証結果・反映・元に戻す
import { computed, ref, watch, type Ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { notify } from '@/common/Notice/notify'
import type { DataCategoryType } from '@/types/OmikujiData'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { useNavigationStore } from '@/editor/stores/useNavigationStore'
import { formatJson, getCategoryValue, hasCategoryItem, reissueIds, validateCategoryJson } from './jsonEditCore'

type Backup = { category: DataCategoryType; json: string; hadChanged: boolean }

export const useJsonEditSession = (category: Ref<DataCategoryType | null>) => {
  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const navigationStore = useNavigationStore()

  const text = ref('')
  /** 開いた時点(または反映・元に戻した直後)のテキスト。「変更前に戻す」の戻り先 */
  const baseText = ref('')
  /** 反映した直後のバックアップ。あるあいだ「元に戻す」を出す */
  const backup = ref<Backup | null>(null)

  const load = () => {
    if (!category.value) return
    text.value = baseText.value = formatJson(getCategoryValue(data.value, category.value))
    backup.value = null
  }

  // 開くたびに、現在のデータから作り直す
  watch(category, (value) => value && load(), { immediate: true })

  const result = computed(() => (category.value ? validateCategoryJson(category.value, text.value, data.value) : null))
  const isEdited = computed(() => text.value !== baseText.value)
  const hasDiff = computed(() => {
    const r = result.value
    return !!r?.ok && r.summary.added + r.summary.removed + r.summary.changed > 0
  })
  const canApply = computed(() => hasDiff.value)

  /** 変更前(開いた時点)に戻す。データには触らない */
  const resetText = () => {
    text.value = baseText.value
  }

  /** テキストを整形する(JSON として読めるときだけ) */
  const reformat = () => {
    try {
      text.value = formatJson(JSON.parse(text.value))
    } catch {
      /* 読めないときは何もしない(エラーは検証結果に出ている) */
    }
  }

  /** 反映したカテゴリで、選択中の項目が消えていたら選択を外す */
  const fixSelection = (cat: DataCategoryType) => {
    const key = navigationStore.selectedItemKey
    if (navigationStore.selectedCategory === cat && key && !hasCategoryItem(data.value, cat, key)) {
      navigationStore.selectItem(null)
    }
  }

  const apply = () => {
    const cat = category.value
    const r = result.value
    if (!cat || !r?.ok || !canApply.value) return
    backup.value = {
      category: cat,
      json: JSON.stringify(getCategoryValue(data.value, cat)),
      hadChanged: omikujiStore.hasChanged,
    }
    const value = reissueIds(r.value)
    omikujiStore.replaceCategory(cat, value)
    fixSelection(cat)
    text.value = baseText.value = formatJson(value)
    notify.success(t('navigation.jsonEdit.applied'))
  }

  const undo = () => {
    const b = backup.value
    if (!b) return
    omikujiStore.replaceCategory(b.category, JSON.parse(b.json))
    omikujiStore.hasChanged = b.hadChanged
    fixSelection(b.category)
    text.value = baseText.value = formatJson(getCategoryValue(data.value, b.category))
    backup.value = null
    notify.info(t('navigation.jsonEdit.undone'))
  }

  return { text, result, isEdited, canApply, backup, resetText, reformat, apply, undo }
}
