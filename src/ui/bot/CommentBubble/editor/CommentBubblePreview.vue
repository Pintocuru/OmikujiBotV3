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
  import { computed, nextTick, onMounted, provide, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { CharacterColorSchema, type CharacterType, type FontFamilyType } from '@/types/OmikujiData'
  import type { CommentBubbleType, ShownCharacter } from '@/types/ui'
  import { withDisplay, type DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import { getCommentBubbleComponent } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import CommentBubbleSelector from '@/ui/bot/CommentBubble/CommentBubbleSelector.vue'
  import { previewColorKey } from '@/ui/bot/CommentBubble/previewColor'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  // Bot投稿文のダミーと「押すたびに切り替わる」仕組みは MockBot 共通部品を使う
  import { pickPreviewMessage, usePreviewBotMessages, type PreviewPreset } from '@/common/MockBot'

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
  const { data } = storeToRefs(useOmikujiStore())
  const locale = computed(() => data.value.settings.editor.locale)

  const selectPreset = () => pickPreviewMessage('greeting', locale.value, { mode: 'random' })

  const build = (preset: PreviewPreset): DisplayedBotMessage[] => [
    withDisplay({
      id: 'preview', // composable が毎回新規発番に差し替える
      timestamp: Date.now(),
      delaySeconds: 0,
      uiKey: 'commentBubble',
      name: props.character?.displayName || props.character?.name || t('uiSettings.commentBubble.preview.userName'),
      characterKey: props.characterKey ?? '',
      iconKey: 'default',
      slots: { message: preset.text },
    }),
  ]

  const {
    current: displayedComments,
    add,
    replay: rebuild,
  } = usePreviewBotMessages(build, {
    selectPreset,
    // 新しいコメントを先頭にする(現行どおり)
    addPosition: 'start',
    seed: () => build(selectPreset()),
  })

  const removeComment = (id: string) => {
    displayedComments.value = displayedComments.value.filter((m) => m.id !== id)
  }

  // サンプルコメントを追加
  const addComment = () => {
    add()
  }

  // 入場アニメーションをやり直す(IDが新しくなり、motion が再生される)
  const replay = async () => {
    displayedComments.value = []
    await nextTick()
    rebuild()
  }

  onMounted(replay)
  watch(() => [props.settings.component, props.settings.enterMotion, props.settings.leaveMotion], replay)
</script>
