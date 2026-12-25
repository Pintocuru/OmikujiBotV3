// src/generator/scripts/EventProcess/fireEventRules.ts
import type { EventType } from '@/types/OmikujiData'
import { useAppStore } from '@/generator/stores/useAppStore'
import type { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { describeError, showErrorNotice } from '@/generator/scripts/Notice/showNotice'

/** ルールを順に実行して BotMessage をスケジュールする(1 件の失敗で、残りを止めない) */
export async function fireEventRules(
  omikujiProcessor: OmikujiProcessor,
  rules: readonly EventType[],
  label: string
): Promise<void> {
  const store = useAppStore()
  for (const rule of rules) {
    try {
      store.scheduleBotMessages(await omikujiProcessor.executeEvent(rule))
    } catch (error) {
      console.error(`${label}「${rule.name}」の実行エラー:`, error)
      showErrorNotice(`${label}「${rule.name}」の実行エラー: ${describeError(error)}`)
    }
  }
}

/** 届いた順に1件ずつ処理する(値の上書きが、実行中の処理と混ざらないようにする) */
export function createSerialQueue(label: string): (task: () => Promise<void>) => void {
  let tail = Promise.resolve()
  return (task) => {
    tail = tail.then(task).catch((error) => {
      console.error(`${label}の処理エラー:`, error)
      showErrorNotice(`${label}の処理エラー: ${describeError(error)}`)
    })
  }
}
