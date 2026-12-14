<!-- src/ui/bot/CommentBubble/editor/CommentBubblePreview.vue -->
<template>
  <HudPreview>
    <CommentBubbleSelector
      :displayedComments="displayedComments"
      :removeComment="removeComment"
      :shown="shown"
      :settings="settings"
      :fontFamily="fontFamily"
      editorPreview
    />

    <template #hud>
      <div class="flex justify-center gap-2 mt-2">
        <button
          type="button"
          class="btn btn-ghost btn-sm"
          aria-label="コメントを追加"
          title="コメントを追加"
          @click="addComment"
        >
          ＋
        </button>

        <button type="button" class="btn btn-ghost btn-sm" @click="replay">
          {{ t('uiSettings.commentBubble.preview.replay') }}
        </button>
      </div>
    </template>
  </HudPreview>
</template>

<script setup lang="ts">
  import { computed, nextTick, onMounted, provide, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { CharacterColorSchema, type CharacterType, type FontFamilyType } from '@/types/OmikujiData'
  import type { CommentBubbleType, ShownCharacter } from '@/types/ui'
  import { withDisplay, type DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import { getCommentBubbleComponent } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import CommentBubbleSelector from '@/ui/bot/CommentBubble/CommentBubbleSelector.vue'
  import { previewColorKey } from '@/ui/bot/CommentBubble/parts/previewColor'
  import HudPreview from '@/editor/parts/HudPreview.vue'

  const props = defineProps<{
    settings: CommentBubbleType
    fontFamily?: FontFamilyType
    characterKey?: string
    character?: CharacterType | null
  }>()

  const color = computed(() => props.character?.color ?? CharacterColorSchema.parse({}))
  provide(previewColorKey, color)

  const layers = computed(() => {
    const images = props.character?.image ?? {}
    const hasSrc = (src?: string[]) => (src ?? []).some((p) => p && p.trim() !== '')
    const entry = hasSrc(images['default']?.src) ? images['default'] : Object.values(images).find((i) => hasSrc(i.src))
    return { src: entry?.src ?? [], animation: entry?.animation }
  })

  const shown = computed<ShownCharacter | null>(() => {
    if (!getCommentBubbleComponent(props.settings.component)?.hasCharacter) return null
    if (!props.characterKey || layers.value.src.length === 0) return null
    return { key: props.characterKey, layers: layers.value.src, animation: layers.value.animation }
  })

  const { t } = useI18n()

  let previewCommentId = 0

  const buildSamples = (): DisplayedBotMessage[] => {
    const sampleKeys = ['sample1', 'sample2'] as const
    const message = t(`uiSettings.commentBubble.preview.${sampleKeys[Math.floor(Math.random() * sampleKeys.length)]}`)

    return [
      withDisplay({
        id: `preview-${previewCommentId++}`,
        timestamp: Date.now(),
        delaySeconds: 0,
        uiKey: 'commentBubble',
        bubble: {
          name: props.character?.displayName ?? t('uiSettings.commentBubble.preview.userName'),
          message,
          characterKey: props.characterKey ?? '',
          iconKey: 'default',
        },
      }),
    ]
  }

  const displayedComments = ref<DisplayedBotMessage[]>([])

  const removeComment = (id: string) => {
    displayedComments.value = displayedComments.value.filter((m) => m.id !== id)
  }

  // サンプルコメントを追加(新しいコメントを先頭にする)
  const addComment = () => {
    displayedComments.value = [...buildSamples(), ...displayedComments.value]
  }

  // 入場アニメーションをやり直す
  const replay = async () => {
    displayedComments.value = []
    await nextTick()
    displayedComments.value = buildSamples()
  }

  onMounted(replay)
  watch(() => [props.settings.component, props.settings.bubbleMotion], replay)
</script>
