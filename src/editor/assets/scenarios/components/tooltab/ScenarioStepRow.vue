<!-- src/editor/assets/scenarios/components/tooltab/ScenarioStepRow.vue -->
<template>
  <div class="flex min-w-0 items-center gap-2 p-1">
    <!-- 遅延秒数 -->
    <span class="badge badge-accent badge-sm shrink-0 rounded">{{ step.delaySeconds }}s</span>

    <!-- 種別アイコン -->
    <component v-if="resolvedIcon" :is="resolvedIcon" class="h-6 w-6 shrink-0" />

    <!-- 内容の目印(同じ種類のステップを見分けるため) -->
    <span v-if="summary" class="max-w-28 truncate text-xs opacity-70">{{ summary }}</span>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ScenarioStepType } from '@/types/OmikujiData'
  import { resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'
  import { scenarioStepKindIcons, uiKindIcons } from '@/maps/OmikujiData'

  const { t, te } = useI18n()

  const props = defineProps<{
    step: ScenarioStepType
  }>()

  const resolvedIcon = computed(() => {
    // message は表示先の UI のアイコン(ステップタイプの選択肢と揃える)
    const iconName =
      props.step.kind === 'message' ? uiKindIcons[props.step.uiKey] : scenarioStepKindIcons[props.step.kind]
    return resolveLucideIcon(iconName)
  })

  const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim()

  const summary = computed<string>(() => {
    const step = props.step
    switch (step.kind) {
      case 'message':
        // 本文がない UI(slots だけで表示するもの)は、最初に入力のある項目を使う
        return oneLine(step.message || Object.values(step.slots).find((value) => value !== '') || '')
      case 'post':
        return oneLine(step.message)
      case 'variable':
        return oneLine(step.message)
      case 'sound':
        return step.soundPath || (step.sound ? t(`mapText.sound.${step.sound}`) : '')
      case 'wordParty':
        return step.wordPartyId
      case 'gameScript': {
        const key = `mapText.gameMeta.${step.scriptKey}.label`
        return step.scriptKey && te(key) ? t(key) : step.scriptKey
      }
      case 'scenarioCall':
        return step.callKeys.length > 0 ? `×${step.callKeys.length}` : ''
    }
  })
</script>
