<!-- src/editor/parts/SettingItem.vue -->
<template>
  <div
    class="p-2 rounded-md shadow-lg bg-base-300 text-base-content"
    :class="isVertical ? 'flex flex-col gap-1' : 'flex items-center gap-4'"
  >
    <div
      class="flex flex-col gap-1 rounded-md p-1 min-w-0"
      :class="[!isVertical && 'w-1/3 sm:w-1/4 shrink-0', variantClass]"
    >
      <div class="font-bold flex items-center gap-2">
        <component :is="IconComponent" v-if="IconComponent" class="w-5 h-5" />

        <span>{{ label }}</span>

        <!-- vertical のときはラベルの右隣に description(長い場合は省略し、ボタン類は右端に残す) -->
        <span
          v-if="description && isVertical"
          class="min-w-0 flex-1 truncate text-xs font-normal text-base-content/60"
          :title="description"
        >
          {{ description }}
        </span>

        <span v-if="showWarning" :title="t('appInfoEditor.settings.common.warning')">
          <AlertTriangle class="w-4 h-4 text-error" />
        </span>

        <!-- 説明ダイアログを開くインフォメーションアイコン -->
        <div v-if="hasInfo" class="tooltip tooltip-top" :data-tip="t('appInfoEditor.settings.common.help')">
          <button
            ref="infoButtonRef"
            type="button"
            class="btn btn-ghost btn-xs btn-circle text-info"
            :aria-label="infoLabel ?? t('appInfoEditor.settings.common.help')"
            @click="openInfo"
          >
            <Info class="w-4 h-4" />
          </button>
        </div>

        <!-- 編集ボタン(対象アイテムの詳細設定ダイアログなどを開く) -->
        <IconButton v-if="showEdit" action="edit" size="sm" variant="secondary" @click="$emit('edit')" />
      </div>

      <!-- horizontal のときは従来どおりラベルの下に description -->
      <span v-if="description && !isVertical" class="text-xs line-clamp-3 wrap-break-word" :title="description">
        {{ description }}
      </span>
    </div>

    <div class="flex-1 min-w-0">
      <slot />
    </div>

    <div v-if="showReset" class="tooltip tooltip-top" :data-tip="t('appInfoEditor.settings.common.reset')">
      <button
        type="button"
        class="btn btn-ghost btn-xs btn-square"
        :aria-label="t('appInfoEditor.settings.common.reset')"
        @click="$emit('reset')"
      >
        <RotateCcw class="w-3 h-3" />
      </button>
    </div>

    <!-- 説明ダイアログ。テーマが効くよう body へ移す(info が無い項目には描画しない) -->
    <Teleport v-if="hasInfo" to="body">
      <div :data-theme="theme">
        <BaseDialog v-model:open="infoOpen" :title="label" size="xl">
          <div class="space-y-3 text-sm">
            <p v-if="infoText" class="whitespace-pre-wrap">{{ infoText }}</p>
            <a v-if="infoUrl" :href="infoUrl" target="_blank" rel="noopener noreferrer" class="link link-primary">
              {{ infoLinkLabel ?? t('appInfoEditor.settings.common.infoLink') }}
            </a>
          </div>
        </BaseDialog>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { DaisyUIColorType } from '@/types/core'
  import { RotateCcw, AlertTriangle, Info } from '@lucide/vue'
  import { LucideIconName, resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import IconButton from '@/editor/parts/IconButton.vue'
  import { resolveTeleportTheme } from '@/editor/parts/composables/resolveTeleportTheme'

  const props = withDefaults(
    defineProps<{
      // i18n 用
      labelKey?: string
      descriptionKey?: string
      infoKey?: string
      // 開発用
      label?: string
      description?: string
      info?: string
      infoUrl?: string
      infoLinkLabel?: string
      infoLabel?: string
      // オプション
      variant?: DaisyUIColorType | null
      icon?: LucideIconName
      showReset?: boolean
      showWarning?: boolean
      showEdit?: boolean
      layout?: 'horizontal' | 'vertical'
    }>(),
    { showReset: false, showEdit: false, layout: 'horizontal' }
  )

  defineEmits<{ reset: []; edit: [] }>()

  const { t } = useI18n()

  const tr = (key?: string, fallback?: string) => (key ? t(key) : (fallback ?? ''))
  const label = computed(() => tr(props.labelKey, props.label))
  const description = computed(() => tr(props.descriptionKey, props.description))
  // infoKey を優先し、未指定なら info を使う(labelKey/label と同型の解決)
  const infoText = computed(() => tr(props.infoKey, props.info))

  // info か infoUrl のどちらかがあれば Info アイコンを出す
  const hasInfo = computed(() => infoText.value !== '' || Boolean(props.infoUrl))

  const isVertical = computed(() => props.layout === 'vertical')

  // safeList.css で safelist 済みの動的クラス
  const variantClass = computed(() => (props.variant ? `bg-${props.variant} text-${props.variant}-content` : ''))

  // 文字列から lucide アイコンコンポーネントを取得
  const IconComponent = computed(() => (props.icon ? resolveLucideIcon(props.icon) : undefined))

  // 説明ダイアログの開閉。テーマはボタン位置から引き継ぐ(Teleport 先には data-theme が届かないため)
  const infoOpen = ref(false)
  const infoButtonRef = ref<HTMLButtonElement | null>(null)
  const theme = ref<string | undefined>(undefined)
  const openInfo = () => {
    theme.value = resolveTeleportTheme(infoButtonRef.value)
    infoOpen.value = true
  }
</script>
