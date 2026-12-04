<!-- src/console/control/EventPads/EventPads.vue -->
<template>
  <div class="flex flex-col">
    <div class="flex items-center justify-end gap-3 px-4 pt-3">
      <div class="flex items-center gap-2" role="group" :aria-label="t('console.eventPads.layout')">
        <LayoutGrid class="h-4 w-4" aria-hidden="true" />
        <button
          v-for="n in padLayouts"
          :key="n"
          type="button"
          class="btn btn-sm"
          :class="layout === n ? 'btn-primary' : 'btn-outline'"
          :aria-label="t('console.eventPads.layoutOption', { count: n, size: padGridSize[n] })"
          :aria-pressed="layout === n"
          @click="layout = n"
        >
          {{ padGridSize[n] }}×{{ padGridSize[n] }}
        </button>
      </div>

      <div class="tooltip tooltip-bottom" :data-tip="t('console.eventPads.help')">
        <button
          type="button"
          class="btn btn-ghost btn-circle btn-sm"
          :aria-label="t('console.eventPads.help')"
          :title="t('console.eventPads.help')"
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
          class="btn aspect-square h-auto min-h-16 text-2xl"
          :class="flashingPadId === padId ? 'btn-primary' : 'btn-neutral'"
          :data-pad-id="padId"
          @click="press(padId)"
        >
          {{ padId.replace('pad-', '') }}
        </button>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { CircleHelp, LayoutGrid } from '@lucide/vue'
  import { padGridSize, padLayouts } from '@/types/OmikujiData'
  import { useEventPads } from './composables/useEventPads'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'

  const { t } = useI18n()
  const { layout, gridSize, pads, status, errorMessage, flashingPadId, press } = useEventPads()
</script>
