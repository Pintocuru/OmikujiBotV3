// src/editor/assets/mikuji/composables/useOmikujiLottery.ts
import { computed } from 'vue'
import { CommentTriggerSchema, CommentTriggerType, OmikujiLotteryType, OmikujiItemType } from '@/types/OmikujiData/'

const defaultTrigger = () => CommentTriggerSchema.parse({})

export function useOmikujiLottery(getItem: () => OmikujiItemType, emitUpdate: (item: OmikujiItemType) => void) {
  const lottery = computed(() => getItem().lottery)
  const hasTrigger = computed(() => lottery.value.trigger !== null)
  const isPriority = computed(() => lottery.value.isPriority)
  const trigger = computed(() => lottery.value.trigger ?? defaultTrigger())

  const emitLottery = (next: OmikujiLotteryType) => {
    emitUpdate({ ...getItem(), lottery: next } as OmikujiItemType)
  }

  // 条件なし / 条件あり(通常) に切り替える。優先は必ず解除される
  const setTriggerEnabled = (enabled: boolean) => {
    emitLottery({
      isPriority: false,
      weight: lottery.value.weight,
      trigger: enabled ? trigger.value : null,
    })
  }

  // 優先 ON/OFF（条件ありのときだけ呼ばれる想定）
  const setPriority = (value: boolean) => {
    const weight = lottery.value.weight
    emitLottery(
      value
        ? { isPriority: true, weight, trigger: trigger.value }
        : { isPriority: false, weight, trigger: trigger.value }
    )
  }

  // trigger の中身だけ差し替える（isPriority はそのまま）
  const setTrigger = (next: CommentTriggerType) => {
    const { isPriority: priority, weight } = lottery.value
    emitLottery(priority ? { isPriority: true, weight, trigger: next } : { isPriority: false, weight, trigger: next })
  }

  return { hasTrigger, isPriority, trigger, setTriggerEnabled, setPriority, setTrigger }
}
