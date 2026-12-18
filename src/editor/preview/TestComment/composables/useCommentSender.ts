// src/editor/preview/TestComment/composables/useCommentSender.ts
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { postComment } from '@/sdk/post/PostOneComme'
import { getPostServiceId, resetPostServiceId } from '@/sdk/service/getPostServiceId'
import { CommentPickSchema } from '@/types/subscribe'
import { getAvatarUrl } from '@/common/DiceBear/getAvatarUrl'

interface Options {
  pickUser: () => { userId: string; userName: string }
  pickComment: () => string
  beforeSend?: () => void
  onUnavailable?: () => void
}

export function useCommentSender({ pickUser, pickComment, beforeSend, onUnavailable }: Options) {
  const { t } = useI18n()
  const count = ref(0)
  const lastComment = ref('')
  const lastCommentDisplay = computed(() => lastComment.value || t('editorPreview.testComment.initialComment'))

  async function sendComment() {
    beforeSend?.()
    const user = pickUser()
    const comment = pickComment()

    const serviceId = await getPostServiceId()
    if (!serviceId) {
      resetPostServiceId() // 次回また取得し直す
      lastComment.value = t('editorPreview.testComment.unavailableService')
      onUnavailable?.()
      return
    }

    try {
      await postComment(
        {
          service: { id: serviceId },
          comment: CommentPickSchema.parse({
            userId: user.userId,
            name: user.userName,
            comment,
            profileImage: getAvatarUrl(user.userName),
          }),
        },
        -5
      )
      count.value++
      lastComment.value = `${user.userName}: ${comment}`
    } catch (e) {
      console.error(e)
    }
  }

  function burstSend(times = 100, spacingMs = 5) {
    for (let i = 0; i < times; i++) setTimeout(sendComment, i * spacingMs)
  }

  return { count, lastCommentDisplay, sendComment, burstSend }
}
