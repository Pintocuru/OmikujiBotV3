<!-- src/editor/assets/scenarios/components/variable/VariableSettings.vue -->
<template>
  <SettingItem
    icon="Code2"
    layout="vertical"
    labelKey="scenarioStep.variable.label"
    infoKey="scenarioStep.variable.info"
    :infoUrl="VARIABLE_PLACEHOLDER_HELP_URL"
  >
    <MessageTextDialog v-model="expression" />
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { ScenarioStepVariableType } from '@/types/OmikujiData'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import MessageTextDialog from '@/editor/parts/MessageTextDialog/MessageTextDialog.vue'
  import { VARIABLE_PLACEHOLDER_HELP_URL } from '@/editor/constants/docsUrl'

  const props = defineProps<{
    step: ScenarioStepVariableType
  }>()

  const emit = defineEmits<{
    'update:step': [step: ScenarioStepVariableType]
  }>()

  // --- Helper Functions ---
  const updateStep = (updates: Partial<ScenarioStepVariableType>) => {
    emit('update:step', { ...props.step, ...updates })
  }

  const expression = computed<string>({
    get: () => props.step.message ?? '',
    set: (value) => updateStep({ message: value }),
  })
</script>
