<!-- src/editor/assets/scenarios/components/Sounds/SoundSettings.vue -->
<template>
  <SettingItem
    layout="vertical"
    icon="Volume2"
    labelKey="scenarioStep.sound.label"
    descriptionKey="scenarioStep.sound.desc"
  >
    <div class="space-y-2">
      <!-- プリセット選択(ポップアップを開く) -->
      <button type="button" class="btn btn-sm w-full justify-between" @click="pickerOpen = true">
        <span class="flex min-w-0 items-center gap-2">
          <component :is="selectedIcon" class="h-4 w-4 shrink-0" />
          <span class="truncate font-mono">{{ selectedLabel }}</span>
        </span>
        <ChevronDown class="h-4 w-4 shrink-0 opacity-60" />
      </button>

      <!-- カスタムサウンド(プリセット選択中は使わないので隠す) -->
      <div v-if="!step.sound">
        <p class="mb-1 text-xs opacity-70">
          {{ t('scenarioStep.sound.customLabel') }}（{{ t('scenarioStep.sound.customDesc') }}）
        </p>
        <input
          v-model="soundPath"
          type="text"
          class="input input-sm w-full"
          :placeholder="t('scenarioStep.sound.customPlaceholder')"
        />
      </div>
    </div>

    <!-- サウンド選択ポップアップ(再生ボタンで試聴、クリックで選択) -->
    <BaseDialog v-model:open="pickerOpen" :title="t('scenarioStep.sound.label')" icon="Volume2" size="3xl">
      <div class="space-y-4">
        <button
          type="button"
          class="flex w-full items-center gap-2 rounded-lg border-2 p-2 text-left transition"
          :class="
            !step.sound && !step.soundPath
              ? 'border-primary bg-primary text-primary-content'
              : 'border-base-300 hover:border-primary'
          "
          @click="selectSound('')"
        >
          <VolumeX class="h-5 w-5 shrink-0" />
          <span>{{ t('scenarioStep.common.none') }}</span>
        </button>

        <section v-for="category in soundCategories" :key="category.key">
          <h4 class="mb-1 text-xs font-bold opacity-70">{{ t(`scenarioStep.sound.categories.${category.key}`) }}</h4>
          <div class="grid grid-cols-2 gap-1.5 sm:grid-cols-3">
            <div
              v-for="key in category.sounds"
              :key="key"
              class="flex items-stretch rounded-lg border-2 transition"
              :class="
                step.sound === key
                  ? 'border-primary bg-primary text-primary-content'
                  : 'border-base-300 hover:border-primary'
              "
            >
              <button
                type="button"
                class="flex min-w-0 flex-1 items-center gap-2 p-2 text-left"
                @click="selectSound(key)"
              >
                <component :is="soundIcons[key]" class="h-5 w-5 shrink-0" />
                <span class="truncate font-mono text-sm">{{ key }}</span>
              </button>
              <button
                type="button"
                class="shrink-0 px-2 opacity-70 transition hover:opacity-100"
                :title="t('scenarioStep.tests.sound')"
                :aria-label="t('scenarioStep.tests.sound')"
                @click="preview(key)"
              >
                <Play class="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </BaseDialog>
  </SettingItem>
</template>

<script setup lang="ts">
  import { computed, ref, type Component } from 'vue'
  import { useI18n } from 'vue-i18n'
  import {
    ArrowRightLeft,
    Bell,
    BellRing,
    Bomb,
    ChevronDown,
    ChevronsUpDown,
    CircleCheck,
    CircleDot,
    CircleX,
    Coins,
    FerrisWheel,
    FolderOpen,
    Frown,
    Heart,
    Megaphone,
    Newspaper,
    PackageOpen,
    PartyPopper,
    Play,
    Sparkles,
    ThumbsDown,
    TrendingUp,
    TriangleAlert,
    VolumeX,
  } from '@lucide/vue'
  import {
    ScenarioStepMessageType,
    ScenarioStepPostType,
    ScenarioStepSoundType,
    SoundKeyType,
  } from '@/types/OmikujiData'
  import { playSoundResolved } from '@/common/sounds'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'

  const { t } = useI18n()

  const props = defineProps<{
    step: ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType
  }>()

  const emit = defineEmits<{
    'update:step': [step: ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType]
  }>()

  const pickerOpen = ref(false)

  // カテゴリ分け(表示はファイル名=キー名そのまま。音の名前は当てにならないため)
  const soundCategories = [
    { key: 'pop', sounds: ['cute', 'bubble', 'twinkle', 'bounce'] },
    { key: 'notice', sounds: ['jingle', 'collect', 'cash', 'notification', 'news', 'decision', 'transition'] },
    { key: 'celebrate', sounds: ['congrats', 'fanfare', 'carnival', 'baseball'] },
    { key: 'fail', sounds: ['warn', 'cancel', 'negative', 'fail', 'explosion'] },
  ] as const satisfies readonly { key: string; sounds: readonly SoundKeyType[] }[]

  // 全サウンドがどれかのカテゴリに入っていること(漏れると型エラー)
  type CategorizedSound = (typeof soundCategories)[number]['sounds'][number]
  const _allCategorized: Record<Exclude<SoundKeyType, CategorizedSound>, never> = {}
  void _allCategorized

  const soundIcons: Record<SoundKeyType, Component> = {
    cute: Heart,
    bubble: CircleDot,
    twinkle: Sparkles,
    bounce: ChevronsUpDown,
    jingle: Bell,
    collect: PackageOpen,
    cash: Coins,
    notification: BellRing,
    news: Newspaper,
    decision: CircleCheck,
    transition: ArrowRightLeft,
    congrats: PartyPopper,
    fanfare: Megaphone,
    carnival: FerrisWheel,
    baseball: TrendingUp,
    warn: TriangleAlert,
    cancel: CircleX,
    negative: ThumbsDown,
    fail: Frown,
    explosion: Bomb,
  }

  const selectedIcon = computed<Component>(() => {
    if (props.step.sound) return soundIcons[props.step.sound as SoundKeyType] ?? VolumeX
    if (props.step.soundPath) return FolderOpen
    return VolumeX
  })

  const selectedLabel = computed(() => {
    if (props.step.sound) return props.step.sound
    if (props.step.soundPath) return t('scenarioStep.sound.customLabel')
    return t('scenarioStep.common.none')
  })

  const updateStep = (updates: Partial<ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType>) => {
    const updatedStep = { ...props.step, ...updates } as
      ScenarioStepMessageType | ScenarioStepPostType | ScenarioStepSoundType
    emit('update:step', updatedStep)
  }

  // 再生ボタンで試聴
  const preview = (key: SoundKeyType) => playSoundResolved(key)

  // プリセット選択時は soundPath をクリア(「なし」も同様)
  const selectSound = (key: SoundKeyType | '') => {
    updateStep({ sound: key, soundPath: '' })
    pickerOpen.value = false
  }

  // カスタムパス入力時は sound をクリア
  const soundPath = computed({
    get: () => props.step.soundPath || '',
    set: (value) => updateStep({ soundPath: value || '', sound: value ? '' : props.step.sound }),
  })
</script>
