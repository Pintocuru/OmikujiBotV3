// src/common/LayerImage/useImageSources.ts
import { computed, ref, watch } from 'vue'
import { getImagePath } from '@/common/AppEnv'

export function useImageSources(layers: () => string[] | string) {
  const errorIndexes = ref(new Set<number>())

  const rawLayers = computed(() => {
    const value = layers()
    return typeof value === 'string' ? [value] : value
  })

  const sources = computed(() =>
    rawLayers.value
      .map((l, i) => ({ l, i }))
      .filter(({ l, i }) => l && !errorIndexes.value.has(i))
      .map(({ l, i }) => ({ src: getImagePath(l), index: i }))
  )

  const onError = (index: number) => {
    // Set を作り直して代入し、確実に再活性化させる
    errorIndexes.value = new Set(errorIndexes.value).add(index)
  }

  // 親が毎回新しい配列を渡しても、中身が同じなら読み込み失敗の記録を消さない(404 の画像を取り直し続けないため)
  const layersKey = computed(() => rawLayers.value.join('\n'))
  watch(layersKey, () => {
    errorIndexes.value = new Set()
  })

  return { sources, onError }
}
