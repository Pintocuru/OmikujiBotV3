// src/console/common/composables/useStreamMeta.ts
import { computed, ref } from 'vue'
import type { ServiceMeta } from '@onecomme.com/onesdk/types/Service'
import { ServiceMetaWatcher } from '@/sdk/subscribe/GetServiceMeta'
import { primaryLiveMeta } from '../scripts/streamMeta'

export type StreamMetaStatus = 'connecting' | 'ready' | 'error'

// 配信状態は画面をまたいで1つだけ持つ (ツールバーは画面ごとにあるが、購読は1回だけ)
const metas = ref<ServiceMeta[]>([])
const status = ref<StreamMetaStatus>('connecting')
let started = false

const start = () => {
  if (started) return
  started = true

  void ServiceMetaWatcher.getInstance()
    .fetchMeta((latest) => {
      metas.value = latest
      status.value = 'ready'
    })
    .then(({ ok }) => {
      if (!ok) status.value = 'error'
    })
}

/** OneSDK の meta 購読から、配信状態 (ON AIR・タイトル・開始時刻・視聴者数・高評価数) を受け取る */
export const useStreamMeta = () => {
  start()

  const primary = computed(() => primaryLiveMeta(metas.value))
  const isLive = computed(() => primary.value !== null)
  const otherLiveTitles = computed(() =>
    metas.value.filter((meta) => meta.isLive && meta !== primary.value && meta.title).map((meta) => meta.title!)
  )

  return { metas, status, primary, isLive, otherLiveTitles }
}
