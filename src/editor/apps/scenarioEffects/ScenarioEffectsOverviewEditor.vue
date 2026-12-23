<!-- src/editor/apps/scenarioEffects/ScenarioEffectsOverviewEditor.vue -->
<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm text-base-content/70">{{ t('scenarioEffects.description') }}</p>
      <label class="form-control w-full max-w-xs">
        <span class="label-text text-xs">{{ t('scenarioEffects.kind') }}</span>
        <select v-model="selectedKind" class="select select-bordered select-sm">
          <option value="">{{ t('scenarioEffects.all') }}</option>
          <option v-for="kind in scenarioStepKinds" :key="kind" :value="kind">{{ kind }}</option>
        </select>
      </label>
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
            <th>{{ t('scenarioEffects.target') }}</th>
            <th>{{ t('scenarioEffects.summary') }}</th>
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
            <td><span class="badge badge-ghost badge-sm">{{ row.step.kind }}</span></td>
            <td class="max-w-48 truncate">{{ row.target }}</td>
            <td class="max-w-72 truncate">{{ row.summary || t('scenarioEffects.noTarget') }}</td>
            <td>
              <span v-if="row.warnings.length" class="text-warning" :title="row.warnings.join('\n')">
                <TriangleAlert class="inline h-4 w-4" /> {{ row.warnings.length }}
              </span>
              <span v-else class="text-success">{{ t('scenarioEffects.ok') }}</span>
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
  import { TriangleAlert } from '@lucide/vue'
  import { useI18n } from 'vue-i18n'
  import { scenarioStepKinds, sortedStepsFromRecord, type GameScriptKey, type ScenarioStepType } from '@/types/OmikujiData'
  import { getGameScriptMeta } from '@/games/gameScriptMeta'
  import { uiKindIcons } from '@/maps/OmikujiData'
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
    summary: string
    warnings: string[]
  }

  const summarize = (step: ScenarioStepType): string => {
    switch (step.kind) {
      case 'message':
      case 'post':
      case 'variable':
        return (step.message || Object.values(step.kind === 'message' ? step.slots : {}).find(Boolean) || '').replace(/\s+/g, ' ').trim()
      case 'sound':
        return step.soundPath || step.sound || ''
      case 'wordParty':
        return step.wordPartyId
      case 'gameScript':
        return step.scriptKey
      case 'scenarioCall':
        return step.callKeys.map((item) => typeof item === 'string' ? item : item.content).join(', ')
    }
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
      }
      else if (step.characterKey) target += ` / ${getCharacterName(step.characterKey)}`
    } else if (step.kind === 'post') {
      target = step.characterKey || t('scenarioEffects.noCharacter')
      if (step.characterKey && !isValidCharacter(step.characterKey)) warnings.push(t('scenarioEffects.characterMissing', { key: step.characterKey }))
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

    return {
      scenarioKey,
      scenarioName: scenario.name || scenarioKey,
      step,
      target,
      summary: summarize(step),
      warnings,
    }
  }

  const rows = computed(() =>
    Object.entries(data.value.assets.scenarios)
      .flatMap(([scenarioKey, scenario]) =>
        sortedStepsFromRecord(scenario.steps).map((step) => buildRow(scenarioKey, scenario, step))
      )
      .filter((row) => !selectedKind.value || row.step.kind === selectedKind.value)
  )

  const openStep = (row: ScenarioEffectRow) => navigation.focusScenarioStep(row.scenarioKey, row.step.id)
</script>
