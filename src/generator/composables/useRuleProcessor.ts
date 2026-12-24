// src/generator/composables/useRuleProcessor.ts
import { watch, onUnmounted } from 'vue'
import { useAppStore } from '@/generator/stores/useAppStore'
import { EventTimerProcessor } from '@/generator/scripts/EventProcess/TimerProcessor'
import { EventServiceProcessor } from '@/generator/scripts/EventProcess/ServiceProcessor'
import { EventReactionProcessor } from '../scripts/EventProcess/ReactionProcessor'
import { EventSurveyProcessor } from '@/generator/scripts/EventProcess/SurveyProcessor'
import { EventPlatformEventsProcessor } from '@/generator/scripts/EventProcess/PlatformEventsProcessor'
import { EventWaitingListProcessor } from '@/generator/scripts/EventProcess/WaitingListProcessor'
import { EventSetListProcessor } from '@/generator/scripts/EventProcess/SetListProcessor'
import { EventSpreadsheetsProcessor } from '@/generator/scripts/EventProcess/SpreadsheetsProcessor'
import { EventPadProcessor } from '@/generator/scripts/EventProcess/PadProcessor'

export function useRuleProcessor() {
  const appStore = useAppStore()

  let processor: ReturnType<typeof createRuleProcessor> | null = null

  watch(
    () => appStore.status,
    (status) => {
      if (status !== 'ready') return

      // 稼働中のものがあれば、作り直す前に止める
      if (processor) {
        processor.timer.stop()
        processor.service.stop()
        processor.reaction.stop()
        processor.survey.stop()
        processor.pad.stop()
        processor.external.forEach((item) => item.stop())
      }
      console.log('🔄 RuleProcessor起動')

      processor = createRuleProcessor()

      console.log('▶️ タイマーイベント起動')
      processor.timer.start()

      console.log('▶️ サービスメタイベント起動')
      processor.service.start()
      console.log('▶️ リアクションイベント起動')
      processor.reaction.start()
      console.log('▶️ アンケートイベント起動')
      processor.survey.start()
      console.log('▶️ ポン出しイベント起動')
      processor.pad.start()
      processor.external.forEach((item) => item.start())
    },
    { immediate: true }
  )

  onUnmounted(() => {
    if (!processor) return
    console.log('🛑 RuleProcessor停止 (unmount)')
    processor.timer.stop()
    processor.service.stop()
    processor.reaction.stop()
    processor.survey.stop()
    processor.pad.stop()
    processor.external.forEach((item) => item.stop())
  })
}

/** 外部イベント(対象のイベントがあるときだけ購読・取得する) */
const createExternalProcessors = () => [
  new EventPlatformEventsProcessor(),
  new EventWaitingListProcessor(),
  new EventSetListProcessor(),
  new EventSpreadsheetsProcessor(),
  // --- external ---
]

/**
 * RuleProcessorファクトリー
 */
function createRuleProcessor() {
  const timer = new EventTimerProcessor()
  const service = new EventServiceProcessor()
  const reaction = new EventReactionProcessor()
  const survey = new EventSurveyProcessor()
  const pad = new EventPadProcessor()

  return {
    external: createExternalProcessors(),
    timer: {
      start: timer.startTimers.bind(timer),
      stop: timer.stopTimers.bind(timer),
    },
    service: {
      start: service.startServices.bind(service),
      stop: service.stopServices.bind(service),
    },
    reaction: {
      start: reaction.startReactions.bind(reaction),
      stop: reaction.stopReactions.bind(reaction),
    },
    survey: {
      start: survey.startSurveys.bind(survey),
      stop: survey.stopSurveys.bind(survey),
    },
    pad: {
      start: pad.startPads.bind(pad),
      stop: pad.stopPads.bind(pad),
    },
  }
}
