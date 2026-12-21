// src/editor/stores/useMikujiSelectionStore.ts
import { ref, watch } from 'vue'
import { defineStore, storeToRefs } from 'pinia'
import { useOmikujiStore } from './useOmikujiStore'

/**
 * おみくじBOXごとの「選択中アイテムID」
 * MikujiBoxEditor(メイン領域)内で選択状態を保持する(アイテム一覧の選択と編集で共有)
 * key は assets.mikuji のキー(events の場合は mikujiKey)
 */
export const useMikujiSelectionStore = defineStore('mikujiSelection', () => {
  const selectedIdByBox = ref<Record<string, string | null>>({})

  // 別データを読み込んだら、前のデータの選択は持ち越さない
  const { data } = storeToRefs(useOmikujiStore())
  watch(data, () => {
    selectedIdByBox.value = {}
  })

  return { selectedIdByBox }
})
