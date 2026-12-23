<!-- src/editor/apps/scenarioEffects/ScenarioEffectsOverviewEditor.vue -->
<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <p class="text-sm text-base-content/70">全シナリオのステップを横断して表示します。行を選択すると該当ステップを編集できます。</p>
      <label class="form-control w-full max-w-xs">
        <span class="label-text text-xs">ステップ種別</span>
        <select v-model="selectedKind" class="select select-bordered select-sm">
          <option value="">すべて</option>
          <option v-for="kind in scenarioStepKinds" :key="kind" :value="kind">{{ kind }}</option>
        </select>
      </label>
    </div>

    <div v-if="rows.length === 0" class="py-6 text-center text-sm text-base-content/60">
      表示できるステップはありません。
    </div>

    <div v-else class="overflow-x-auto">
      <table class="table table-sm">
        <thead>
          <tr>
            <th>シナリオ</th>
            <th>種別</th>
            <th>対象</th>
            <th>要約</th>
            <th>状態</th>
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
            <td class="max-w-72 truncate">{{ row.summary || '—' }}</td>
            <td>
              <span v-if="row.warnings.length" class="text-warning" :title="row.warnings.join('\n')">
                <TriangleAlert class="inline h-4 w-4" /> {{ row.warnings.length }}
              </span>
              <span v-else class="text-success">OK</span>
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
  import { scenarioStepKinds, sortedStepsFromRecord, type ScenarioStepType } from '@/types/OmikujiData'
  import { getUiMessageSpec } from '@/types/generator/scripts/BotMessageSlotMap'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'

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

  const buildRow = (scenarioKey: string, scenario: (typeof data.value.assets.scenarios)[string], step: ScenarioStepType & { id: string }): ScenarioEffectRow => {
    const warnings: string[] = []
    let target = '—'

    if (step.kind === 'message') {
      target = step.uiKey
      if (!getUiMessageSpec(step.uiKey as never)) warnings.push(`UI「${step.uiKey}」が登録されていません`)
      if (step.characterKey && !isValidCharacter(step.characterKey)) warnings.push(`キャラクター「${step.characterKey}」が存在しません`)
      else if (step.characterKey) target += ` / ${getCharacterName(step.characterKey)}`
    } else if (step.kind === 'post') {
      target = step.characterKey || 'キャラクターなし'
      if (step.characterKey && !isValidCharacter(step.characterKey)) warnings.push(`キャラクター「${step.characterKey}」が存在しません`)
      else if (step.characterKey) target = getCharacterName(step.characterKey)
    } else if (step.kind === 'scenarioCall') {
      target = 'シナリオ'
      for (const item of step.callKeys) {
        const key = typeof item === 'string' ? item : item.content
        if (key && !data.value.assets.scenarios[key]) warnings.push(`呼び出し先シナリオ「${key}」が存在しません`)
      }
    } else if (step.kind === 'gameScript') {
      target = step.scriptKey || 'スクリプト未指定'
    } else if (step.kind === 'wordParty') {
      target = step.wordPartyId || 'WordParty未指定'
    } else if (step.kind === 'sound') {
      target = 'サウンド'
    } else if (step.kind === 'variable') {
      target = '変数'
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

  const rows = computed(() => Object.entries(data.value.assets.scenarios)
    .flatMap(([scenarioKey, scenario]) => sortedStepsFromRecord(scenario.steps).map((step) => buildRow(scenarioKey, scenario, step)))
    .filter((row) => !selectedKind.value || row.step.kind === selectedKind.value))

  const openStep = (row: ScenarioEffectRow) => navigation.focusScenarioStep(row.scenarioKey, row.step.id)
</script>
