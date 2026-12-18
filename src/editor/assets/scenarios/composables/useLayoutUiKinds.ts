// src/editor/assets/scenarios/composables/useLayoutUiKinds.ts
import { computed } from 'vue'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import type { UiKind } from '@/types/OmikujiData'
import { getLayoutUis } from '@/ui/uiLayoutMap'
import { postUiKinds } from '@/types/generator'

/**
 * 現在のレイアウトで、投稿を受け取れる UI
 * - layoutUiKinds: message の表示先に選べる UI
 * - defaultUiKind: 新規ステップの表示先(commentBubble があればそれ。なければ先頭の UI)
 */
export const useLayoutUiKinds = () => {
  const omikujiStore = useOmikujiStore()

  const layoutUiKinds = computed<UiKind[]>(() =>
    (getLayoutUis(omikujiStore.data.ui.layout) ?? []).filter((kind) => postUiKinds.includes(kind))
  )

  const defaultUiKind = computed<UiKind>(() =>
    layoutUiKinds.value.includes('commentBubble' as UiKind)
      ? ('commentBubble' as UiKind)
      : (layoutUiKinds.value[0] ?? ('commentBubble' as UiKind))
  )

  return { layoutUiKinds, defaultUiKind }
}
