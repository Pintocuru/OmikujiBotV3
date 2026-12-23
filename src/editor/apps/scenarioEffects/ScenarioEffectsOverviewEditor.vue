<!-- src/editor/apps/scenarioEffects/ScenarioEffectsOverviewEditor.vue -->
<template>
  <div class="space-y-2">
    <p class="text-sm text-base-content/70">{{ t('scenarioEffects.description') }}</p>

    <div class="flex flex-wrap gap-2" :aria-label="t('scenarioEffects.kind')">
      <button
        type="button"
        class="badge badge-lg gap-1"
        :class="selectedKind === '' ? 'badge-primary' : 'badge-ghost'"
        @click="selectedKind = ''"
      >
        {{ t('scenarioEffects.all') }}
      </button>
      <button
        v-for="kind in scenarioStepKinds"
        :key="kind"
        type="button"
        class="badge badge-lg gap-1"
        :class="selectedKind === kind ? 'badge-primary' : 'badge-ghost'"
        :aria-pressed="selectedKind === kind"
        @click="selectedKind = selectedKind === kind ? '' : kind"
      >
        <component :is="getKindIcon(kind)" class="h-3.5 w-3.5" />
        {{ t(`mapText.scenarioStepKind.${kind}`) }}
      </button>
    </div>

    <div v-if="rows.length === 0" class="py-6 text-center text-sm text-base-content/60">
      {{ t('scenarioEffects.empty') }}
    </div>

    <div v-else class="overflow-x-auto">
      <table class="table table-sm">
        <thead>
          <tr>
            <th>{{ t('scenarioEffects.scenario') }}</th>
            <th>{{ t('scenarioEffects.kind') }}</th>
            <th>{{ t('scenarioEffects.delay') }}</th>
            <th>{{ t('scenarioEffects.target') }}</th>
            <th>{{ t('scenarioEffects.status') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="row in rows"
            :key="`${row.scenarioKey}:${row.step.id}`"
            class="cursor-pointer hover:bg-base-200"
            tabindex="0"
            @click="openStep(row)"
            @keydown.enter.prevent="openStep(row)"
            @keydown.space.prevent="openStep(row)"
          >
            <td class="font-medium">{{ row.scenarioName }}</td>
            <td>
              <span class="badge badge-ghost badge-sm gap-1 whitespace-nowrap">
                <component :is="getStepIcon(row.step)" class="h-3.5 w-3.5" />
                {{ t(`mapText.scenarioStepKind.${row.step.kind}`) }}
              </span>
            </td>
            <td @click.stop>
              <label class="flex items-center gap-1">
                <input
                  type="number"
                  class="input input-bordered input-xs w-20"
                  min="0"
                  step="0.1"
                  :aria-label="t('scenarioEffects.delay')"
                  :value="row.step.delaySeconds"
                  @change="updateDelay(row, $event)"
                />
                <span class="text-xs text-base-content/60">{{ t('scenarioEffects.seconds') }}</span>
              </label>
            </td>
            <td class="max-w-40 truncate">{{ row.target }}</td>
            <td>
              <span v-if="row.warnings.length" class="text-warning" :title="row.warnings.join('\n')">
                <TriangleAlert class="inline h-4 w-4" /> {{ row.warnings.length }}
              </span>
              <span v-else class="text-success" :title="t('scenarioEffects.ok')">
                <Check class="inline h-4 w-4" />
              </span>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { Check, TriangleAlert } from '@lucide/vue'
  import { useI18n } from 'vue-i18n'
  import {
    scenarioStepKinds,
    sortedStepsFromRecord,
    type GameScriptKey,
    type ScenarioStepType,
  } from '@/types/OmikujiData'
  import { getGameScriptMeta } from '@/games/gameScriptMeta'
  import { scenarioStepKindIcons, uiKindIcons } from '@/maps/OmikujiData'
  import { resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'

  const { t } = useI18n()
  const selectedKind = ref('')
  const store = useOmikujiStore()
  const { data } = storeToRefs(store)
  const navigation = useNavigationStore()
  const { getCharacterName, isValidCharacter } = useCharacterLookup()

  type ScenarioEffectRow = {
    scenarioKey: string
    scenarioName: string
    step: ScenarioStepType & { id: string }
    target: string
    warnings: string[]
  }

  const buildRow = (
    scenarioKey: string,
    scenario: (typeof data.value.assets.scenarios)[string],
    step: ScenarioStepType & { id: string }
  ): ScenarioEffectRow => {
    const warnings: string[] = []
    let target = t('scenarioEffects.noTarget')

    if (step.kind === 'message') {
      target = step.uiKey
      if (!uiKindIcons[step.uiKey as keyof typeof uiKindIcons]) {
        warnings.push(t('scenarioEffects.uiMissing', { key: step.uiKey }))
      }
      if (step.characterKey && !isValidCharacter(step.characterKey)) {
        warnings.push(t('scenarioEffects.characterMissing', { key: step.characterKey }))
      } else if (step.characterKey) target += ` / ${getCharacterName(step.characterKey)}`
    } else if (step.kind === 'post') {
      target = step.characterKey || t('scenarioEffects.noCharacter')
      if (step.characterKey && !isValidCharacter(step.characterKey))
        warnings.push(t('scenarioEffects.characterMissing', { key: step.characterKey }))
      else if (step.characterKey) target = getCharacterName(step.characterKey)
    } else if (step.kind === 'scenarioCall') {
      target = t('scenarioEffects.scenarioTarget')
      for (const item of step.callKeys) {
        const key = typeof item === 'string' ? item : item.content
        if (key && !data.value.assets.scenarios[key]) warnings.push(t('scenarioEffects.scenarioMissing', { key }))
      }
    } else if (step.kind === 'gameScript') {
      target = step.scriptKey || t('scenarioEffects.scriptUnset')
      if (step.scriptKey && !getGameScriptMeta(step.scriptKey as GameScriptKey)) {
        warnings.push(t('scenarioEffects.gameScriptMissing', { key: step.scriptKey }))
      }
    } else if (step.kind === 'wordParty') {
      target = step.wordPartyId || t('scenarioEffects.wordPartyUnset')
    } else if (step.kind === 'sound') {
      target = t('scenarioEffects.sound')
    } else if (step.kind === 'variable') {
      target = t('scenarioEffects.variable')
    }

    return { scenarioKey, scenarioName: scenario.name || scenarioKey, step, target, warnings }
  }

  const rows = computed(() =>
    Object.entries(data.value.assets.scenarios)
      .flatMap(([scenarioKey, scenario]) =>
        sortedStepsFromRecord(scenario.steps).map((step) => buildRow(scenarioKey, scenario, step))
      )
      .filter((row) => !selectedKind.value || row.step.kind === selectedKind.value)
  )

  const getKindIcon = (kind: (typeof scenarioStepKinds)[number]) => resolveLucideIcon(scenarioStepKindIcons[kind])

  const getStepIcon = (step: ScenarioStepType) =>
    resolveLucideIcon(step.kind === 'message' ? uiKindIcons[step.uiKey] : scenarioStepKindIcons[step.kind])

  const updateDelay = (row: ScenarioEffectRow, event: Event) => {
    const input = event.target as HTMLInputElement
    const value = Number(input.value)
    if (!Number.isFinite(value) || value < 0) {
      input.value = String(row.step.delaySeconds)
      return
    }
    row.step.delaySeconds = value
  }

  const openStep = (row: ScenarioEffectRow) => navigation.focusScenarioStep(row.scenarioKey, row.step.id)
</script>
