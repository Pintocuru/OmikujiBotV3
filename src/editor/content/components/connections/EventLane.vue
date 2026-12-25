<!-- src/editor/content/components/connections/EventLane.vue -->
<!-- イベント: 発動順(upstream スロットに出す) → 自分 → 接続先(子: みくじ箱 / シナリオ)。みくじ箱の先のシナリオは出さない(親・自分・子の3点で見る) -->
<template>
  <LaneLayout
    :upstreamLabel="t('connections.eventOrderLabel')"
    :downstreamLabel="t(`categories.${mode === 'mikuji' ? 'mikuji' : 'scenarios'}.label`)"
  >
    <template #upstream>
      <!-- 発動順(カテゴリ内の並び順) -->
      <EventOrderControl />
      <div v-if="unreachableWarning" class="alert alert-warning w-auto px-3 py-2 text-sm">
        <TriangleAlert class="h-4 w-4 shrink-0" />
        <span>
          <span class="font-bold">{{ t('connections.unreachableOmikuji') }}</span>
          <span class="block text-xs">{{ unreachableWarningReason }}</span>
        </span>
      </div>
    </template>

    <template #downstream>
      <!-- 接続先の方式の切り替え(未接続のときだけ。接続済みはチップのアイコンで分かる) -->
      <div v-if="!connected" class="join">
        <button class="btn btn-xs join-item" :class="{ 'btn-active': mode === 'mikuji' }" @click="mode = 'mikuji'">
          {{ t('categories.mikuji.label') }}
        </button>
        <button class="btn btn-xs join-item" :class="{ 'btn-active': mode === 'scenario' }" @click="mode = 'scenario'">
          {{ t('categories.scenarios.label') }}
        </button>
      </div>

      <!-- 接続先の変更ボタン(接続済みのときだけ。未接続は下の選択ボタンで足りる) -->
      <div v-if="connected" class="tooltip tooltip-bottom" :data-tip="changeLabel">
        <button class="btn btn-xs btn-ghost btn-square" :aria-label="changeLabel" @click="pickerOpen = true">
          <ArrowLeftRight class="w-4 h-4" />
        </button>
      </div>

      <template v-if="connected">
        <LinkGroup :items="targetItems" :loading="false" />
        <!-- 直接接続 → みくじ箱(抽選や trigger を使いたくなったとき) -->
        <div v-if="mode === 'scenario'" class="tooltip tooltip-bottom" :data-tip="t('connections.convertToBox')">
          <button
            class="btn btn-xs btn-ghost btn-square"
            :aria-label="t('connections.convertToBox')"
            @click="convertToBox"
          >
            <PackagePlus class="w-4 h-4" />
          </button>
        </div>
        <!-- みくじ箱 → シナリオ直接接続(解除しなくても切り替えられる) -->
        <div v-if="mode === 'mikuji'" class="tooltip tooltip-bottom" :data-tip="t('connections.switchToScenario')">
          <button
            class="btn btn-xs btn-ghost btn-square"
            :aria-label="t('connections.switchToScenario')"
            @click="switchToScenario"
          >
            <Zap class="w-4 h-4" />
          </button>
        </div>
        <!-- 直接接続のクールダウン(みくじ箱経由はアイテム側で設定する) -->
        <label v-if="mode === 'scenario'" class="input input-xs flex w-42 items-center gap-1">
          <span class="text-xs opacity-60">{{ t('cooldownOverview.columns.cooldown') }}</span>
          <input
            type="number"
            class="min-w-0 grow"
            step="0.1"
            :value="directCooldown ?? 0"
            :title="t('omikujiItem.header.cooldown.inputTitle')"
            @change="updateCooldown(($event.target as HTMLInputElement).value)"
          />
          <span class="text-xs opacity-60">{{ t('omikujiItem.header.cooldown.unit') }}</span>
        </label>
      </template>

      <!-- 未接続 / 参照切れ -->
      <LaneNotice v-else>
        <span v-if="missingKey" class="badge badge-warning">
          {{ t(mode === 'mikuji' ? 'connections.boxMissing' : 'connections.scenarioMissing', { key: missingKey }) }}
        </span>
        <span class="text-sm">{{ t(mode === 'mikuji' ? 'connections.noBoxHint' : 'connections.noScenarioHint') }}</span>
        <button class="btn btn-sm btn-neutral" @click="pickerOpen = true">
          {{ t(mode === 'mikuji' ? 'connections.chooseBox' : 'connections.chooseScenario') }}
        </button>
        <button class="btn btn-sm btn-outline" @click="createAndConnect">
          {{ t(mode === 'mikuji' ? 'common.actions.createMikujiBox' : 'omikujiItem.scenario.create') }}
        </button>
      </LaneNotice>
    </template>

    <MikujiPickerDialog
      v-if="mode === 'mikuji'"
      v-model:open="pickerOpen"
      :selectedKey="currentKey('mikuji')"
      @select="onSelect"
    />
    <ScenarioPickerDialog v-else v-model:open="pickerOpen" :selectedKey="currentKey('scenario')" @select="onSelect" />
  </LaneLayout>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { ArrowLeftRight, PackagePlus, TriangleAlert, Zap } from '@lucide/vue'
  import { getEventTarget, OmikujiItemSchema, type CommentEventType, type EventCategoryType } from '@/types/OmikujiData'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useGetAssetData } from '@/editor/stores/useGetAssetData'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import ScenarioPickerDialog from '@/editor/assets/mikuji/components/run/ScenarioPickerDialog.vue'
  import MikujiPickerDialog from './MikujiPickerDialog.vue'
  import LaneLayout from './LaneLayout.vue'
  import LaneNotice from './LaneNotice.vue'
  import EventOrderControl from './EventOrderControl.vue'
  import LinkGroup from '@/editor/helpers/referenceGraph/LinkGroup.vue'
  import { findUnreachableCommentEventWarning } from '../../composables/unreachableCommentEvent'
  import type { LinkItem } from '@/editor/helpers/referenceGraph/types'

  const { t } = useI18n()
  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { getEvent, getEvents } = useGetEventData()
  const { getAsset } = useGetAssetData()
  const { updateEvent, addAsset } = useOmikujiStore()

  const pickerOpen = ref(false)

  const event = computed(() =>
    selectedItemKey.value
      ? (getEvent(selectedCategory.value as EventCategoryType, selectedItemKey.value) ?? null)
      : null
  )
  const target = computed(() => getEventTarget(event.value ?? {}))
  const directCooldown = computed(() => {
    const destination = event.value?.destination
    return destination?.kind === 'scenario' ? destination.cooldownSeconds : undefined
  })

  /** 表示中の方式。接続済みならその接続先に合わせ、切り替えはピッカーを選ぶためだけに使う */
  const mode = ref<'mikuji' | 'scenario'>('mikuji')
  watch(
    () => [event.value?.id, target.value.kind] as const,
    ([, kind]) => {
      mode.value = kind === 'scenario' ? 'scenario' : 'mikuji'
    },
    { immediate: true }
  )

  /** 表示中の方式で接続しているキー */
  const currentKey = (kind: 'mikuji' | 'scenario') => (target.value.kind === kind ? target.value.key : undefined)

  const targetItems = computed<LinkItem[]>(() => {
    const key = currentKey(mode.value)
    if (!key) return []
    const category = mode.value === 'mikuji' ? 'mikuji' : 'scenarios'
    const asset = getAsset(category, key)
    return asset ? [{ category, key, name: asset.name || key }] : []
  })
  const connected = computed(() => targetItems.value.length > 0)
  const missingKey = computed(() => (connected.value ? undefined : currentKey(mode.value)))
  const changeLabel = computed(() =>
    t(mode.value === 'mikuji' ? 'connections.changeBox' : 'connections.changeScenario')
  )

  const unreachableWarning = computed(() => {
    if (selectedCategory.value !== 'comments' || !event.value) return undefined
    const current = event.value as CommentEventType
    const events = getEvents('comments') as CommentEventType[]
    return findUnreachableCommentEventWarning(
      current,
      events,
      (item) => getAsset('mikuji', getEventTarget(item).key)?.omikuji
    )
  })

  const unreachableWarningReason = computed(() => {
    const warning = unreachableWarning.value
    if (!warning) return ''
    return warning.kind === 'blocksLater'
      ? t('connections.unreachableOmikujiBlocksLater')
      : t('connections.unreachableOmikujiBlockedByEarlier', { name: warning.blockerName })
  })

  /** 表示中の方式で接続先を切り替える('' で接続解除) */
  const onSelect = (key: string) => {
    if (!event.value) return
    updateEvent(selectedCategory.value as EventCategoryType, event.value.id, {
      destination: key ? toDestination(key) : null,
    })
  }

  /** 表示中の方式の接続先を作る。直接接続どうしの付け替えではクールダウンを引き継ぐ */
  const toDestination = (key: string) =>
    mode.value === 'mikuji'
      ? { kind: 'mikuji' as const, key }
      : { kind: 'scenario' as const, key, cooldownSeconds: directCooldown.value }

  /** 新しいみくじ箱 / シナリオを作成して、すぐ接続する */
  const createAndConnect = () => onSelect(addAsset(mode.value === 'mikuji' ? 'mikuji' : 'scenarios'))

  /** 直接接続を、同じシナリオとクールダウンを持つアイテム1件のみくじ箱に置き換える */
  const convertToBox = () => {
    const { kind, key } = target.value
    if (!event.value || kind !== 'scenario') return
    const name = event.value.name || getAsset('scenarios', key)?.name || ''
    const item = OmikujiItemSchema.parse({
      name,
      kind: 'scenario',
      scenarioKey: key,
      cooldownSeconds: directCooldown.value,
    })
    const boxKey = addAsset('mikuji', { name, omikuji: [item] })
    updateEvent(selectedCategory.value as EventCategoryType, event.value.id, {
      destination: { kind: 'mikuji', key: boxKey },
    })
  }

  /** みくじ箱接続から、シナリオ直接接続へ切り替える(ピッカーで選ぶまでデータは変わらない) */
  const switchToScenario = () => {
    mode.value = 'scenario'
    pickerOpen.value = true
  }

  // ピッカーを閉じたら、表示中の方式を実際の接続先に戻す(選ばずに閉じた場合)
  watch(pickerOpen, (open) => {
    if (!open) mode.value = target.value.kind === 'scenario' ? 'scenario' : 'mikuji'
  })

  /** 直接接続のクールダウン(空欄・数値でない入力は 0) */
  const updateCooldown = (value: string) => {
    const { kind, key } = target.value
    if (!event.value || kind !== 'scenario') return
    const num = parseFloat(value)
    updateEvent(selectedCategory.value as EventCategoryType, event.value.id, {
      destination: { kind, key, cooldownSeconds: isNaN(num) ? 0 : num },
    })
  }
</script>
