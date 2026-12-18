<!-- src/editor/assets/placeholders/PlaceholderPreview.vue -->
<template>
  <IconButton
    action="drawTest"
    size="sm"
    outline
    tip-key="placeholder.previewTooltip"
    :disabled="!values.length"
    @click="handleDraw"
  />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'

  import { handleNormalizedValues, type WeightValueType, type WeightValuesArrayType } from '@/types/OmikujiData'
  import { processTestPlaceholder } from '@/editor/helpers/shared/processTestPlaceholder'

  import { notify } from '@/common/Notice/notify'
  import { calcWeightPercentages, drawByWeight } from '@/engine/DrawOmikuji/DrawOmikuji'
  import { postSpeech } from '@/sdk/post/PostOneComme'
  import { useGetAssetData } from '@/editor/stores/useGetAssetData'
  import IconButton from '@/editor/parts/IconButton.vue'

  const { t } = useI18n()

  const props = defineProps<{
    values: WeightValuesArrayType
  }>()

  const { getAssets } = useGetAssetData()
  const placeholdersMap = computed(() => getAssets('placeholders'))

  // 抽選実行(条件は無視して全値から抽選するので、確率は条件を考えない目安)
  const draw = () => {
    const items = handleNormalizedValues(props.values)
    const drawn = drawByWeight(items)
    if (!drawn) return null
    return { drawn, percent: calcWeightPercentages(items)[items.indexOf(drawn)] }
  }

  // 結果表示
  const showResult = (drawn: WeightValueType, percent: number, message: string) => {
    notify.success(t('placeholder.drawResultTitle'), {
      text: t('placeholder.drawResultText', { content: message, weight: drawn.weight, percent }),
      durationMs: 15000,
    })
  }

  const showError = () => {
    notify.error(t('placeholder.drawResultTitle'), { text: t('placeholder.drawFailed') })
  }

  // メイン処理
  const handleDraw = () => {
    const result = draw()
    if (!result?.drawn.content) return showError()

    const message = processTestPlaceholder(result.drawn.content, placeholdersMap.value)
    showResult(result.drawn, result.percent, message.text)
    postSpeech(message.text)
  }
</script>
