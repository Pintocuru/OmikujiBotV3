// src/editor/shell/useUndoShortcuts.ts
import { onBeforeUnmount, onMounted } from 'vue'

// チェックボックスやスライダーなど、文字入力でない input ではエディター側の Undo を使う
const NON_TEXT_INPUTS = ['button', 'checkbox', 'color', 'file', 'radio', 'range', 'reset', 'submit']

const isTextEditing = (target: EventTarget | null) => {
  if (target instanceof HTMLInputElement) return !NON_TEXT_INPUTS.includes(target.type)
  return target instanceof HTMLElement && (target instanceof HTMLTextAreaElement || target.isContentEditable)
}

/** Ctrl+Z / Ctrl+Shift+Z / Ctrl+Y。テキスト入力中とダイアログ表示中は何もしない */
export function useUndoShortcuts(undo: () => void, redo: () => void) {
  const onKeydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.altKey || !(event.ctrlKey || event.metaKey)) return
    const key = event.key.toLowerCase()
    if (key !== 'z' && key !== 'y') return
    if (isTextEditing(event.target) || document.querySelector('dialog[open]')) return

    event.preventDefault()
    if (key === 'y' || event.shiftKey) redo()
    else undo()
  }

  onMounted(() => window.addEventListener('keydown', onKeydown))
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
}
