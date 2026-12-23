<!-- src/editor/apps/scenarioEffects/ScenarioEffectsOverviewEditor.vue -->
<template>
  <div class="space-y-2">
    <p class="text-sm text-base-content/70">{{ t('scenarioEffects.description') }}</p>

    <div class="flex flex-wrap gap-2" :aria-label="t('scenarioEffects.kind')">
      <button
        type="button"
        class="badge badge-lg gap-1"
        :class="selectedKind === '' ? 'badge-primary' : 'badge-ghost'"
        :aria-pressed="selectedKind === ''"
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
        {{ t(`mapText.scenarioStepKind.${kind}.label`) }}
      </button>
    </div>

    <div v-if="groups.length === 0" class="py-6 text-center text-sm text-base-content/60">
      {{ t('scenarioEffects.empty') }}
    </div>

    <div v-else class="overflow-x-auto">
      <table class="table table-sm">
        <thead>
          <tr>
            <th>{{ t('scenarioEffects.delay') }}</th>
            <th>{{ t('scenarioEffects.kind') }}</th>
            <th>{{ t('scenarioEffects.summary') }}</th>
            <th>{{ t('scenarioEffects.status') }}</th>
            <th></th>
          </tr>
        </thead>
        <tbody v-for="group in groups" :key="group.scenarioKey">
          <tr class="bg-base-200">
            <th colspan="4" class="text-sm">{{ group.scenarioName }}</th>
            <th class="text-right">
              <button type="button" class="btn btn-xs whitespace-nowrap" @click="openScenario(group.scenarioKey)">
                <Pencil class="h-3.5 w-3.5" />
                {{ t('scenarioEffects.editScenario') }}
              </button>
            </th>
          </tr>
          <tr v-for="row in group.rows" :key="row.step.id">
            <td>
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
            <td>
              <span class="badge badge-ghost badge-sm gap-1 whitespace-nowrap">
                <component :is="getStepIcon(row.step)" class="h-3.5 w-3.5" />
                {{ t(`${stepChoiceI18nBase(stepToChoice(row.step))}.label`) }}
              </span>
            </td>
            <td class="w-full max-w-0">
              <div class="truncate" :title="row.summary">{{ row.summary || '—' }}</div>
              <div v-for="warning in row.warnings" :key="warning" class="text-xs text-warning">{{ warning }}</div>
            </td>
            <td>
              <span v-if="row.warnings.length" class="text-warning whitespace-nowrap">
                <TriangleAlert class="inline h-4 w-4" /> {{ row.warnings.length }}
              </span>
              <span v-else class="text-success" :title="t('scenarioEffects.ok')">
                <Check class="inline h-4 w-4" />
              </span>
            </td>
            <td class="text-right">
              <button
                type="button"
                class="btn btn-ghost btn-xs btn-square"
                :title="t('scenarioEffects.editStep')"
                :aria-label="t('scenarioEffects.editStep')"
                @click="openStep(group.scenarioKey, row.step.id)"
              >
                <Pencil class="h-3.5 w-3.5" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { Check, Pencil, TriangleAlert } from '@lucide/vue'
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
  import { stepChoiceI18nBase, stepToChoice } from '@/editor/assets/scenarios/components/items/stepChoice'

  const { t, te } = useI18n()
  const selectedKind = ref('')
  const store = useOmikujiStore()
  const { data } = storeToRefs(store)
  const navigation = useNavigationStore()
  const { getCharacterName, isValidCharacter } = useCharacterLookup()

  type ScenarioEffectRow = {
    step: ScenarioStepType & { id: string }
    summary: string
    warnings: string[]
  }

  const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim()

  const withName = (characterKey: string, text: string): string =>
    characterKey && isValidCharacter(characterKey) ? `${getCharacterName(characterKey)}: ${text}` : text

  const scenarioLabel = (key: string): string => data.value.assets.scenarios[key]?.name || key

  const buildRow = (step: ScenarioStepType & { id: string }): ScenarioEffectRow => {
    const warnings: string[] = []
    let summary = ''

    if (
      (step.kind === 'message' || step.kind === 'post') &&
      step.characterKey &&
      !isValidCharacter(step.characterKey)
    ) {
      warnings.push(t('scenarioEffects.characterMissing', { key: step.characterKey }))
    }

    switch (step.kind) {
      case 'message':
        if (!uiKindIcons[step.uiKey as keyof typeof uiKindIcons]) {
          warnings.push(t('scenarioEffects.uiMissing', { key: step.uiKey }))
        }
        // 本文がない UI は、最初に入力のある slot を使う
        summary = withName(
          step.characterKey,
          oneLine(step.message || Object.values(step.slots).find((value) => value !== '') || '')
        )
        break
      case 'post':
        summary = step.characterKey
          ? withName(step.characterKey, oneLine(step.message))
          : `${t('scenarioEffects.noCharacter')}: ${oneLine(step.message)}`
        break
      case 'variable':
        summary = oneLine(step.message)
        break
      case 'sound':
        summary = step.soundPath || (step.sound ? t(`mapText.sound.${step.sound}`) : '')
        break
      case 'wordParty':
        summary = step.wordPartyId || t('scenarioEffects.wordPartyUnset')
        break
      case 'gameScript': {
        if (step.scriptKey && !getGameScriptMeta(step.scriptKey as GameScriptKey)) {
          warnings.push(t('scenarioEffects.gameScriptMissing', { key: step.scriptKey }))
        }
        const labelKey = `mapText.gameMeta.${step.scriptKey}.label`
        summary = step.scriptKey ? (te(labelKey) ? t(labelKey) : step.scriptKey) : t('scenarioEffects.scriptUnset')
        break
      }
      case 'scenarioCall': {
        const keys = step.callKeys.map((item) => (typeof item === 'string' ? item : item.content)).filter(Boolean)
        for (const key of keys) {
          if (!data.value.assets.scenarios[key]) warnings.push(t('scenarioEffects.scenarioMissing', { key }))
        }
        summary = keys.map(scenarioLabel).join(' / ')
        break
      }
    }

    return { step, summary, warnings }
  }

  // 秒数を編集した行が移動しないよう、並び順は画面を開いた時点の秒数で決める
  const sortDelays = new Map<string, number>()
  watch(data, () => sortDelays.clear(), { flush: 'sync' })

  const sortDelay = (scenarioKey: string, step: ScenarioStepType & { id: string }): number => {
    const key = `${scenarioKey}:${step.id}`
    const delay = sortDelays.get(key) ?? step.delaySeconds
    sortDelays.set(key, delay)
    return delay
  }

  const groups = computed(() =>
    Object.entries(data.value.assets.scenarios)
      .sort(([, a], [, b]) => a.order - b.order)
      .map(([scenarioKey, scenario]) => ({
        scenarioKey,
        scenarioName: scenario.name || scenarioKey,
        rows: sortedStepsFromRecord(scenario.steps)
          .filter((step) => !selectedKind.value || step.kind === selectedKind.value)
          .sort((a, b) => sortDelay(scenarioKey, a) - sortDelay(scenarioKey, b))
          .map(buildRow),
      }))
      .filter((group) => group.rows.length > 0)
  )

  const getKindIcon = (kind: (typeof scenarioStepKinds)[number]) => resolveLucideIcon(scenarioStepKindIcons[kind])

  const getStepIcon = (step: ScenarioStepType) =>
    resolveLucideIcon(step.kind === 'message' ? uiKindIcons[step.uiKey] : scenarioStepKindIcons[step.kind])

  const updateDelay = (row: ScenarioEffectRow, event: Event) => {
    const input = event.target as HTMLInputElement
    const value = Number(input.value)
    if (input.value === '' || !Number.isFinite(value) || value < 0) {
      input.value = String(row.step.delaySeconds)
      return
    }
    row.step.delaySeconds = value
  }

  const openStep = (scenarioKey: string, stepId: string) => navigation.focusScenarioStep(scenarioKey, stepId)
  const openScenario = (scenarioKey: string) => navigation.openItem('scenarios', scenarioKey)
</script>
