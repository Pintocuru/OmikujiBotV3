// src/generator/stores/ExternalEvent/ExternalEventState.ts
import { shallowReactive } from 'vue'

const initialValues = {
  eventKind: '',
  eventPhase: '',
  eventMessage: '',
  eventUser: '',
  waitingName: '',
  waitingTiming: '',
  waitingCount: 0,
  setListTitle: '',
  setListName: '',
  setListTiming: '',
  sheet1: '',
  sheet2: '',
  sheet3: '',
  sheet4: '',
  sheet5: '',
  // --- values ---
}

export type ExternalEventValues = typeof initialValues

/**
 * 外部イベントの最新の値を持つ (プレースホルダー用)
 * 発火後も値を残し、次の発火で上書きする
 */
export class ExternalEventState {
  private readonly values = shallowReactive<ExternalEventValues>({ ...initialValues })

  getValues(): ExternalEventValues {
    return { ...this.values }
  }

  update(values: Partial<ExternalEventValues>): void {
    Object.assign(this.values, values)
  }
}
