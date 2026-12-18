// src/editor/preview/TestComment/composables/useAutoRunner.ts
import { ref, onUnmounted } from 'vue'

export function useAutoRunner(task: () => Promise<void>, intervalSec = ref(2)) {
  const isRunning = ref(false)
  let timer: ReturnType<typeof setTimeout> | null = null

  function clearTimer() {
    if (timer) clearTimeout(timer)
    timer = null
  }

  function loop() {
    if (!isRunning.value) return
    timer = setTimeout(
      async () => {
        await task()
        loop()
      },
      Math.max(100, intervalSec.value * 1000)
    )
  }

  function start() {
    if (isRunning.value) return
    isRunning.value = true
    loop()
  }

  function stop() {
    isRunning.value = false
    clearTimer()
  }

  const toggle = () => (isRunning.value ? stop() : start())

  onUnmounted(stop)

  return { isRunning, intervalSec, start, stop, toggle }
}
