<!-- src/ui/bot/CommentBubble/CommentBubble.vue -->
<template>
  <CommentBubbleSelector
    :displayedComments="displayedComments"
    :removeComment="removeComment"
    :shown="shown"
    :settings="setting"
    :fontFamily="appStore.data.ui.fontFamily"
  />
</template>

<script setup lang="ts">
  import { computed, onMounted, onUnmounted } from 'vue'
  import { CommentBubbleSchema, ShownCharacter } from '@/types/ui'
  import CommentBubbleSelector from './CommentBubbleSelector.vue'
  import { useFilteredBotMessages } from '@/ui/common/useFilteredBotMessages'
  import { useBotDisplay } from '@/ui/common/useBotDisplay'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useCharacters } from '@/common/characters/useCharacters'

  const appStore = useAppStore()

  const { characterMap, hasImage, iconSrc, getCharacterLayers, getCharacterAnimation } = useCharacters(
    () => appStore.data.assets.characters
  )

  // 設定（未設定ならスキーマの既定値）
  const setting = computed(() => CommentBubbleSchema.parse(appStore.data.ui.settings.commentBubble ?? {}))

  // 全コメントを対象にする（characterKey での絞り込みなし）
  // autoHide=false のときは表示秒数を無期限(0)にする。ON なら各メッセージの値(未指定なら文字数から自動)
  // 設定は読み込み時に一度だけ反映される(変更は generator の再読み込み後)
  const { messages } = useFilteredBotMessages('commentBubble', {
    displaySeconds: setting.value.autoHide ? undefined : 0,
  })
  const { displayedComments, removeComment, start, stop } = useBotDisplay(messages)

  // 表示中コメントのうち、画像を持つキャラの最新のもの（displayedComments は新しい順）
  const latestComment = computed(
    () => displayedComments.value.find((m) => m.display.visible && hasImage(m.bubble.characterKey)) ?? null
  )

  // 表示するキャラクター: コメント中はそのキャラ(iconKeyの表情)、なければ常時表示キャラ(default固定)
  const shown = computed<ShownCharacter | null>(() => {
    const msg = latestComment.value
    if (msg) {
      return {
        key: msg.bubble.characterKey as string,
        layers: getCharacterLayers(msg),
        animation: getCharacterAnimation(msg),
      }
    }

    const key = setting.value.persistentCharacter
    if (!key || !hasImage(key)) return null
    return {
      key,
      layers: iconSrc(key, 'default'),
      animation: characterMap.value[key]?.image.default?.animation,
    }
  })

  onMounted(start)
  onUnmounted(stop)
</script>
