<!-- src/editor/helpers/JsonEditor/JsonEditDialog.vue -->
<!-- カテゴリ単位のJSON直接編集ダイアログ。検証に通ったときだけ反映できる(隠しモード: サイドバーのカテゴリを右クリック/Shift+クリック) -->
<template>
  <BaseDialog :open="open" :title="title" icon="Braces" size="4xl" :persistent="isEdited" @update:open="onUpdateOpen">
    <div class="flex flex-col gap-2">
      <div class="flex items-center gap-1">
        <p class="text-xs opacity-60">{{ t('navigation.jsonEdit.hint') }}</p>
        <!-- SettingItem の infoUrl と同じ仕様: 説明ダイアログに、GitHub のページへのリンクを置く -->
        <HelpButton :title="t('navigation.jsonEdit.helpTitle')">
          <p class="whitespace-pre-wrap">{{ t('navigation.jsonEdit.helpText') }}</p>
          <a :href="JSON_EDIT_HELP_URL" target="_blank" rel="noopener noreferrer" class="link link-primary">
            {{ t('appInfoEditor.settings.common.infoLink') }}
          </a>
        </HelpButton>
      </div>

      <textarea
        v-model="text"
        class="textarea textarea-bordered w-full h-96 font-mono text-xs leading-relaxed whitespace-pre"
        spellcheck="false"
        autocomplete="off"
        wrap="off"
      />

      <!-- 検証結果 -->
      <div v-if="result && !result.ok" class="alert alert-error alert-soft text-xs flex-col items-start gap-1">
        <div class="font-medium">{{ t('navigation.jsonEdit.invalid', { count: result.issues.length }) }}</div>
        <ul class="list-disc pl-4 max-h-32 overflow-y-auto w-full">
          <li v-for="(issue, i) in result.issues.slice(0, MAX_ISSUES)" :key="i" class="break-all">
            <span v-if="issue.where" class="font-mono mr-1">{{ issue.where }}:</span>{{ issue.message }}
          </li>
        </ul>
        <div v-if="result.issues.length > MAX_ISSUES" class="opacity-70">
          {{ t('navigation.jsonEdit.moreIssues', { count: result.issues.length - MAX_ISSUES }) }}
        </div>
      </div>
      <div v-else-if="result?.ok" class="text-xs opacity-80">
        {{
          t('navigation.jsonEdit.summary', {
            before: result.summary.before,
            after: result.summary.after,
            added: result.summary.added,
            removed: result.summary.removed,
            changed: result.summary.changed,
          })
        }}
      </div>

      <!-- 反映直後の「元に戻す」 -->
      <div v-if="backup" class="alert alert-info alert-soft text-xs py-2">
        <span>{{ t('navigation.jsonEdit.appliedNotice') }}</span>
        <button class="btn btn-xs" @click="undo">
          <Undo2 :size="14" />{{ t('navigation.jsonEdit.undo') }}
        </button>
      </div>
    </div>

    <template #actions>
      <button class="btn btn-ghost btn-sm" @click="copy">
        <Copy :size="16" />{{ t('navigation.jsonEdit.copy') }}
      </button>
      <button class="btn btn-ghost btn-sm" :disabled="!isJson" @click="reformat">
        <AlignLeft :size="16" />{{ t('navigation.jsonEdit.format') }}
      </button>
      <button class="btn btn-ghost btn-sm" :disabled="!isEdited" @click="resetText">
        <RotateCcw :size="16" />{{ t('navigation.jsonEdit.reset') }}
      </button>
      <button class="btn btn-primary btn-sm" :disabled="!canApply" @click="apply">
        <Check :size="16" />{{ t('navigation.jsonEdit.apply') }}
      </button>
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { AlignLeft, Check, Copy, RotateCcw, Undo2 } from '@lucide/vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import type { DataCategoryType } from '@/types/OmikujiData'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import HelpButton from '@/editor/parts/HelpButton.vue'
  import { JSON_EDIT_HELP_URL } from '@/editor/constants/docsUrl'
  import { useJsonClipboard } from '../useJsonClipboard'
  import { useJsonEditEntry } from './useJsonEditEntry'
  import { useJsonEditSession } from './useJsonEditSession'

  /** エラー一覧に出す上限(超えた分は「他 N 件」) */
  const MAX_ISSUES = 20

  const { t } = useI18n()
  const { target, closeJsonEdit } = useJsonEditEntry()

  // 閉じるアニメーション中もタイトルが変わらないよう、最後に開いたカテゴリを覚えておく
  const lastCategory = ref<DataCategoryType | null>(target.value)
  watch(target, (value) => value && (lastCategory.value = value))

  const open = computed(() => target.value !== null)
  const title = computed(() =>
    lastCategory.value
      ? t('navigation.jsonEdit.title', { category: t(`categories.${lastCategory.value}.label`) })
      : ''
  )
  // 編集中(isEdited)は外側クリック・Esc では閉じない。×で閉じるときは確認する
  const onUpdateOpen = async (value: boolean) => {
    if (value) return
    if (isEdited.value) {
      const ok = await dialog.confirm({
        tone: 'warning',
        title: t('navigation.jsonEdit.discardTitle'),
        text: t('navigation.jsonEdit.discardText'),
        confirmLabel: t('navigation.jsonEdit.discardConfirm'),
      })
      if (!ok) return
    }
    closeJsonEdit()
  }

  const { text, result, isEdited, canApply, backup, resetText, reformat, apply, undo } = useJsonEditSession(target)

  // 整形ボタン: テキストが JSON として読めるか(スキーマ不一致でも整形はできる)
  const isJson = computed(() => {
    try {
      JSON.parse(text.value)
      return true
    } catch {
      return false
    }
  })

  const { copyJson } = useJsonClipboard<unknown>({ parse: (raw) => raw })
  const copy = () => {
    try {
      void copyJson(JSON.parse(text.value))
    } catch {
      void navigator.clipboard.writeText(text.value)
    }
  }
</script>
