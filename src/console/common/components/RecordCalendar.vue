<!-- src/console/common/components/RecordCalendar.vue -->
<!-- 記録・配信がある日に目印を付け、記録のない日は押せなくするカレンダー (cally)。GameLog / ScoreRecords の左上で使う -->
<template>
  <div class="record-calendar rounded-box bg-base-200 p-2">
    <!-- calendar-date / calendar-month は Web Components。isCustomElement の設定を増やさないよう <component is> で描画する -->
    <component :is="'calendar-date'" ref="calendarEl" class="cally w-full" @change="onChange">
      <!-- slot は Vue 2 の slot ではなく、Web Components (cally) の名前付きスロット -->
      <!-- eslint-disable vue/no-deprecated-slot-attribute -->
      <svg
        slot="previous"
        class="size-4 fill-current"
        viewBox="0 0 24 24"
        role="img"
        :aria-label="t('common.calendar.previous')"
      >
        <path d="M15.75 19.5 8.25 12l7.5-7.5" />
      </svg>
      <svg
        slot="next"
        class="size-4 fill-current"
        viewBox="0 0 24 24"
        role="img"
        :aria-label="t('common.calendar.next')"
      >
        <path d="m8.25 4.5 7.5 7.5-7.5 7.5" />
      </svg>
      <!-- eslint-enable vue/no-deprecated-slot-attribute -->
      <component :is="'calendar-month'" />
    </component>
  </div>
</template>

<script setup lang="ts">
  import 'cally' // <calendar-date> などの登録 (ES モジュールは1回だけ評価されるので、両画面から使っても重複しない)
  import { computed, onMounted, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { toDateKey } from '@/console/common/scripts/recordDate'

  /** <calendar-date> の、このコンポーネントが触る JS プロパティ (isDateDisallowed / getDayParts は HTML 属性にできない) */
  interface CalendarDateElement extends HTMLElement {
    value: string
    focusedDate?: string
    isDateDisallowed?: (date: Date) => boolean
    getDayParts?: (date: Date) => string
  }

  const { t } = useI18n()

  const props = defineProps<{
    /** 記録がある日付 ('YYYY-MM-DD') */
    recordDates: string[]
    /** 選択中の日付 ('YYYY-MM-DD')。なければ null */
    selectedDate: string | null
  }>()

  const emit = defineEmits<{
    select: [date: string]
  }>()

  const calendarEl = ref<CalendarDateElement | null>(null)
  const recordSet = computed(() => new Set(props.recordDates))

  // 記録がない日は選べなくし、記録がある日には part 'has-record' を付ける (ドットは下の CSS で描く)
  // cally は関数の参照が変わると描き直すため、日付の一覧が変わったときだけ新しい関数を渡す
  const applyDates = () => {
    const el = calendarEl.value
    if (!el) return
    const dates = recordSet.value
    el.isDateDisallowed = (date) => {
      const key = toDateKey(date)
      return !key || !dates.has(key)
    }
    el.getDayParts = (date) => {
      const key = toDateKey(date)
      return key && dates.has(key) ? 'has-record' : ''
    }
  }

  // 選択中の日付を反映する。月の表示は、選択が変わったときだけ動かす
  // (自動更新のたびに動かすと、前の月を見ようとしても選択中の月へ戻されてしまう)
  const applySelected = () => {
    const el = calendarEl.value
    if (!el) return
    const selected = props.selectedDate ?? ''
    if (el.value !== selected) el.value = selected
    if (selected) el.focusedDate = selected
  }

  onMounted(() => {
    applyDates()
    applySelected()
  })
  // 配列は自動更新のたびに作り直されるので、中身が同じなら何もしない
  watch(() => props.recordDates.join(','), applyDates)
  watch(() => props.selectedDate, applySelected)

  // cally の change は bubbles しないので、<calendar-date> に直接付ける
  const onChange = (event: Event) => {
    const value = (event.currentTarget as CalendarDateElement).value
    if (value) emit('select', value)
  }
</script>

<style>
  /* 記録がある日の目印 (ドット)。cally の getDayParts で付けた part に、色だけ重ねる (DaisyUI の .cally の見た目は変えない) */
  .record-calendar calendar-month::part(has-record) {
    background-image: radial-gradient(circle at 50% 85%, currentColor 0.14rem, transparent 0.16rem);
  }
  /* 左の aside (18rem) からはみ出さない */
  .record-calendar calendar-date,
  .record-calendar calendar-month {
    display: block;
    max-width: 100%;
  }
</style>
