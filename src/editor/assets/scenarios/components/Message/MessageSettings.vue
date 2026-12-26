<!-- src/editor/assets/scenarios/components/Message/MessageSettings.vue -->
<template>
  <!-- 未登録 UI -->
  <UnregisteredUiNotice v-if="!isRegistered" :uiKey="step.uiKey" class="mb-4" />

  <template v-else>
    <!-- キャラクターを使う UI: キャラ・アイコン -->
    <SettingItem v-if="spec?.usesCharacter" layout="vertical" icon="User" labelKey="scenarioStep.common.character">
      <CharacterIconPicker :character-key="step.characterKey ?? ''" :icon-key="step.iconKey" @select="updateStep" />
    </SettingItem>

    <!-- UI ごとの slots (UiMessageSpecs の map から入力欄を作る) -->
    <component v-if="slotsEditor" :is="slotsEditor" :slots="step.slots" @update:slots="updateStep({ slots: $event })" />
    <SettingItem
      v-else-if="slotKeys.length > 0"
      icon="MessageSquare"
      layout="vertical"
      labelKey="scenarioStep.messageSettings.slots"
    >
      <div v-for="key in slotKeys" :key="key" class="mb-2">
        <p class="mb-1 flex flex-wrap items-baseline gap-x-2 text-sm font-medium">
          {{ slotText(key, 'title') }}
          <span class="text-xs opacity-60">
            {{ slotText(key, 'description') }}
          </span>
          <code class="ml-auto text-xs font-normal opacity-60 select-all">{{ slotVariableReference(key) }}</code>
        </p>

        <!-- 本文の slot は、複数行とプレースホルダーを扱えるダイアログで編集する -->
        <MessageTextDialog
          v-if="key === 'message'"
          :modelValue="step.slots[key] ?? ''"
          @update:modelValue="updateSlot(key, $event)"
        />
        <input
          v-else
          type="text"
          class="input input-sm w-full"
          :value="step.slots[key] ?? ''"
          @input="updateSlot(key, ($event.target as HTMLInputElement).value)"
        />
      </div>
    </SettingItem>

    <!-- この UI にない項目名(typo・旧形式の slotN・他の UI 用の項目) -->
    <div v-if="unknownSlotKeys.length > 0" role="alert" class="alert alert-warning mb-4 text-sm">
      {{ t('scenarioStep.messageSettings.unknownSlots', { keys: unknownSlotKeys.join(', ') }) }}
    </div>

    <!-- わんコメへの投稿 ON/OFF (postSlots を宣言した UI だけ) -->
    <SettingItem
      v-if="spec?.postSlots?.length"
      icon="Megaphone"
      labelKey="scenarioStep.messageSettings.post"
      descriptionKey="scenarioStep.messageSettings.postInfo"
    >
      <input
        type="checkbox"
        class="toggle toggle-primary"
        :checked="step.post"
        @change="updateStep({ post: ($event.target as HTMLInputElement).checked })"
      />
    </SettingItem>
    <div v-if="invalidReason" role="alert" class="alert alert-warning text-sm">
      {{ t(`scenarioStep.postSettings.${invalidReason}`) }}
    </div>

    <!-- 投稿stepの追加(表示と投稿が一体ではない UI) -->
    <div v-if="showPostStepButtons" class="flex gap-2">
      <button type="button" class="btn btn-sm btn-outline" @click="emit('add-post-step')">
        {{ t('scenarioStep.postSettings.addPostStep') }}
      </button>
    </div>

    <!-- 投稿を受け取らない UI (データ不整合の保険) -->
    <p v-if="slotKeys.length === 0 && !spec?.acceptsEmptyMessage" class="text-sm opacity-60">
      {{ t('scenarioStep.messageSettings.noPost') }}
    </p>
  </template>

  <SoundSettings
    v-if="soundEnabled"
    :step="step"
    @update:step="emit('update:step', $event as ScenarioStepMessageType)"
  />
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import CharacterIconPicker from '@/editor/parts/CharacterPicker/CharacterIconPicker.vue'
  import { ScenarioStepMessageType } from '@/types/OmikujiData'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import MessageTextDialog from '@/editor/parts/MessageTextDialog/MessageTextDialog.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import SoundSettings from '../Sounds/SoundSettings.vue'
  import { getUiMessageSpec } from '@/types/generator'
  import { getUiSlotsEditor } from '@/editor/ui/uiEditorRegistry'
  import { getUiLoader } from '@/ui/uiRegistry'
  import UnregisteredUiNotice from '../preview/UnregisteredUiNotice.vue'

  import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
  import { canAddPostStep, slotVariableReference } from '../items/postStep'

  const { t, te } = useI18n()

  const props = defineProps<{
    step: ScenarioStepMessageType
  }>()

  const emit = defineEmits<{
    'update:step': [step: ScenarioStepMessageType]
    'add-post-step': []
  }>()

  const { data } = storeToRefs(useOmikujiStore())
  const soundEnabled = computed(() => data.value.settings.generator.soundEnabled)
  const isRegistered = computed(() => !!getUiLoader(props.step.uiKey))
  const slotsEditor = computed(() => getUiSlotsEditor(props.step.uiKey))
  // 表示先の UI
  const spec = computed(() => getUiMessageSpec(props.step.uiKey))
  const slotKeys = computed<readonly string[]>(() => spec.value?.slots ?? [])
  // step.slots にあるが、この UI の項目名にないキー(専用エディターの UI でも出す)
  const unknownSlotKeys = computed(() => Object.keys(props.step.slots).filter((k) => !slotKeys.value.includes(k)))
  const showPostStepButtons = computed(() => canAddPostStep(props.step))

  const updateStep = (updates: Partial<ScenarioStepMessageType>) => {
    emit('update:step', { ...props.step, ...updates })
  }

  // 投稿 ON でも投稿されない設定のときは警告する(投稿stepの警告と揃える)
  const { getCharacter } = useCharacterLookup()
  const invalidReason = computed<'invalidNoCharacter' | 'invalidModeNone' | null>(() => {
    if (!props.step.post || !spec.value?.postSlots?.length) return null
    const character = props.step.characterKey ? getCharacter(props.step.characterKey) : null
    if (!character) return 'invalidNoCharacter'
    if (character.displayOption.mode === 'none') return 'invalidModeNone'
    return null
  })

  // 項目の表示名・説明(i18n にないときは、項目名をそのまま表示する)
  const slotText = (key: string, field: 'title' | 'description'): string => {
    const i18nKey = `uiSettings.slots.${props.step.uiKey}.${key}.${field}`
    if (te(i18nKey)) return t(i18nKey)
    return field === 'title' ? key : ''
  }

  const updateSlot = (key: string, value: string) => {
    updateStep({ slots: { ...props.step.slots, [key]: value } })
  }
</script>
