<!-- src/console/common/components/ScoreRecordFields.vue -->
<!-- 記録のタイトル・概要の入力欄。「記録してリセット」(UsersConsole) と「記録を修正」(ScoreRecords) で共有する -->
<template>
  <div class="flex flex-col gap-3">
    <label class="form-control w-full gap-1">
      <span class="label-text">{{ scoreRecordFieldsMessages.titleLabel }}</span>
      <input
        ref="titleInput"
        v-model="title"
        type="text"
        class="input input-bordered input-sm w-full"
        :maxlength="SCORE_RECORD_TITLE_MAX"
        :placeholder="scoreRecordFieldsMessages.titlePlaceholder"
        :list="suggestions.length > 0 ? listId : undefined"
        :disabled="disabled"
        @keydown.enter="onEnter($event, () => emit('submit'))"
      />
      <!-- 最近のタイトル (前回と同じタイトルを、選んで入れられる) -->
      <datalist :id="listId">
        <option v-for="suggestion in suggestions" :key="suggestion" :value="suggestion" />
      </datalist>
    </label>

    <label class="form-control w-full gap-1">
      <span class="label-text">{{ scoreRecordFieldsMessages.descriptionLabel }}</span>
      <textarea
        v-model="description"
        class="textarea textarea-bordered w-full"
        rows="4"
        :maxlength="SCORE_RECORD_DESCRIPTION_MAX"
        :placeholder="scoreRecordFieldsMessages.descriptionPlaceholder"
        :disabled="disabled"
      />
    </label>
  </div>
</template>

<script setup lang="ts">
  import { ref, useId } from 'vue'
  import { SCORE_RECORD_DESCRIPTION_MAX, SCORE_RECORD_TITLE_MAX } from '@/types/api'
  import { scoreRecordFieldsMessages } from '../maps/ScoreRecordFieldsMessageMap'
  import { onEnter } from '../scripts/imeEnter'

  withDefaults(defineProps<{ disabled?: boolean; suggestions?: readonly string[] }>(), {
    disabled: false,
    suggestions: () => [],
  })
  const title = defineModel<string>('title', { required: true })
  const description = defineModel<string>('description', { required: true })
  const emit = defineEmits<{ submit: [] }>()

  const listId = useId()
  const titleInput = ref<HTMLInputElement>()

  /** タイトル欄にフォーカスして全選択する (そのまま打てば、前回のタイトルを書き換えられる) */
  const focusTitle = () => {
    titleInput.value?.focus()
    titleInput.value?.select()
  }
  defineExpose({ focusTitle })
</script>
