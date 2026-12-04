// src/console/common/scripts/imeEnter.ts
// 日本語入力の「変換を確定する Enter」を、決定の操作として扱わないための判定

/** 変換中 (確定前) の Enter か。ブラウザによっては、確定の Enter でも keydown (key: 'Enter') が来るため isComposing だけでは足りない */
export function isImeEnter(event: Pick<KeyboardEvent, 'isComposing' | 'keyCode'>): boolean {
  return event.isComposing || event.keyCode === 229
}

/** 変換の確定ではない Enter のときだけ、handler を呼ぶ (入力欄の @keydown.enter 用) */
export function onEnter(event: KeyboardEvent, handler: () => void): void {
  if (isImeEnter(event)) return
  event.preventDefault()
  handler()
}
