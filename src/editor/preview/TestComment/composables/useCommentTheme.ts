// src/editor/preview/TestComment/composables/useCommentTheme.ts
import { ref, computed, type Ref } from 'vue'
import { COMMENT_THEME_KEYS, pickTestComment, type CommentThemeKey } from '@/common/MockUser'
import { LocaleType } from '@/types/OmikujiData'

type ThemeSelection = CommentThemeKey | 'custom'

const THEME_STORAGE_KEY = 'omikujibot:testCommentTheme'

function readSavedTheme(): { theme: ThemeSelection; customText: string } | null {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { theme?: string; customText?: string }
    const isValid = parsed.theme === 'custom' || (COMMENT_THEME_KEYS as readonly string[]).includes(parsed.theme ?? '')
    return {
      theme: isValid ? (parsed.theme as ThemeSelection) : 'chat',
      customText: typeof parsed.customText === 'string' ? parsed.customText : '',
    }
  } catch {
    return null
  }
}

export function useCommentTheme(locale: Ref<LocaleType>) {
  const saved = readSavedTheme()
  const selectedTheme = ref<ThemeSelection>(saved?.theme ?? 'chat')
  const customText = ref(saved?.customText ?? '')

  const customComments = computed(() =>
    customText.value
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
  )

  function saveTheme() {
    try {
      localStorage.setItem(
        THEME_STORAGE_KEY,
        JSON.stringify({ theme: selectedTheme.value, customText: customText.value })
      )
    } catch {
      // 保存できなくても送信は続ける
    }
  }

  function pickComment() {
    return selectedTheme.value === 'custom'
      ? pickTestComment('chat', customComments.value, locale.value)
      : pickTestComment(selectedTheme.value, undefined, locale.value)
  }

  return { selectedTheme, customText, saveTheme, pickComment }
}
