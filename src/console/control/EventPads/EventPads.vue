<!-- src/console/control/EventPads/EventPads.vue -->
<template>
  <div class="flex flex-col">
    <div class="flex items-center justify-end gap-3 px-4 pt-3">
      <div class="flex items-center gap-2" role="group" :aria-label="t('eventPads.layout')">
        <LayoutGrid class="h-4 w-4" aria-hidden="true" />
        <button
          v-for="n in padLayouts"
          :key="n"
          type="button"
          class="btn btn-sm"
          :class="layout === n ? 'btn-primary' : 'btn-outline'"
          :aria-label="t('eventPads.layoutOption', { count: n, size: padGridSize[n] })"
          :aria-pressed="layout === n"
          @click="layout = n"
        >
          {{ padGridSize[n] }}×{{ padGridSize[n] }}
        </button>
      </div>

      <button v-if="!isPopup" type="button" class="btn btn-ghost btn-sm" @click="openWindow">
        <ExternalLink class="h-4 w-4" aria-hidden="true" />
        {{ t('eventPads.openWindow') }}
      </button>

      <div class="tooltip tooltip-bottom" :data-tip="t('eventPads.help')">
        <button
          type="button"
          class="btn btn-ghost btn-circle btn-sm"
          :aria-label="t('eventPads.help')"
          :title="t('eventPads.help')"
          disabled
        >
          <CircleHelp class="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>

    <StatusNotice :status="status" :errorMessage="errorMessage" />

    <main class="mx-auto flex w-full max-w-xl flex-col gap-3 p-4">
      <div class="grid gap-3" :style="{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }">
        <button
          v-for="padId in pads"
          :key="padId"
          type="button"
          class="btn aspect-square h-auto min-h-16 min-w-0 flex-col gap-1 overflow-hidden p-1"
          :class="padClass(padId)"
          :data-pad-id="padId"
          :title="padTitle(padId)"
          @click="press(padId)"
        >
          <span :class="displays?.[padId].name ? 'text-xs opacity-70' : 'text-2xl'">
            {{ padId.replace('pad-', '') }}
          </span>
          <span v-if="displays?.[padId].name" class="line-clamp-2 w-full break-all text-sm leading-tight">
            {{ displays[padId].name }}
          </span>
        </button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { CircleHelp, ExternalLink, LayoutGrid } from '@lucide/vue'
  import { padGridSize, padLayouts, type PadIdType } from '@/types/OmikujiData'
  import { padButtonClass } from '@/common/pads/padDisplay'
  import { notify } from '@/common/Notice/notify'
  import { isConsoleWindow, openConsoleWindow } from '@/console/composables/consoleWindow'
  import { usePadDisplays } from './composables/usePadDisplays'
  import { useEventPads } from './composables/useEventPads'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'

  const { t } = useI18n()
  const { layout, gridSize, pads, status, errorMessage, flashingPadId, press } = useEventPads()
  const { displays } = usePadDisplays()
  const isPopup = isConsoleWindow('eventPads')

  const openWindow = () => {
    if (!openConsoleWindow('eventPads'))
      notify.warning(t('shell.windowOpenFailed.title'), { text: t('shell.windowOpenFailed.body') })
  }

  const padClass = (padId: PadIdType) => {
    const display = displays.value?.[padId]
    return [
      padButtonClass[display?.color ?? 'neutral'],
      display && !display.inUse ? 'opacity-40' : '',
      flashingPadId.value === padId ? 'ring-4 ring-base-content' : '',
    ]
  }

  const padTitle = (padId: PadIdType) => {
    const display = displays.value?.[padId]
    if (display && !display.inUse) return t('eventPads.unused')
    return display?.name || undefined
  }
</script>
