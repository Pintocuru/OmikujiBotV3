<!-- src/console/control/UsersConsole/components/TagEditor.vue -->
<!-- ユーザーの汎用タグ (key と value) の一覧編集 (UserBadgeTitleDialog の一部)。変更は v-model の一覧に反映し、入力の誤りは error で受け取る -->
<template>
  <section>
    <h4 class="mb-2 text-sm font-semibold">{{ t('usersConsole.editor.tags') }}</h4>
    <ul v-if="tags.length > 0" class="mb-3 flex flex-col gap-2">
      <li v-for="(tag, index) in tags" :key="draftKeyOf(tag)" class="flex items-center gap-2">
        <input
          v-model="tag.key"
          type="text"
          class="input input-bordered input-sm min-w-0 grow"
          :maxlength="USER_TAG_KEY_MAX_LENGTH"
          :placeholder="t('usersConsole.editor.tagKey')"
          :aria-label="t('usersConsole.editor.tagKey')"
        />
        <input
          v-model="tag.value"
          type="text"
          class="input input-bordered input-sm min-w-0 grow"
          :maxlength="USER_TAG_VALUE_MAX_LENGTH"
          :placeholder="t('usersConsole.editor.tagValue')"
          :aria-label="t('usersConsole.editor.tagValue')"
        />
        <button
          class="btn btn-ghost btn-xs btn-square text-error"
          :aria-label="t('usersConsole.editor.removeTag', { key: tag.key })"
          :title="t('usersConsole.editor.removeTag', { key: tag.key })"
          @click="removeTag(index)"
        >
          <X class="h-4 w-4" />
        </button>
      </li>
    </ul>
    <p v-else class="mb-3 text-xs opacity-60">{{ t('usersConsole.editor.noTags') }}</p>
    <button class="btn btn-outline btn-sm" @click="addTag">
      <Plus class="h-4 w-4" />
      {{ t('usersConsole.editor.addTag') }}
    </button>
    <p v-if="error" class="mt-2 text-xs text-error">{{ error }}</p>
    <p class="mt-2 text-xs opacity-60">{{ t('usersConsole.editor.tagsResetHint') }}</p>
  </section>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Plus, X } from '@lucide/vue'
  import { USER_TAG_KEY_MAX_LENGTH, USER_TAG_VALUE_MAX_LENGTH } from '@/types/api'
  import { draftKeyOf } from '../scripts/draftKey'
  import type { UserTagDraft } from '../scripts/userTags'

  const { t } = useI18n()
  const tags = defineModel<UserTagDraft[]>({ required: true })
  defineProps<{ error?: string }>()
  // 行を足す・消すとき、表示中の入力エラーを消してもらう
  const emit = defineEmits<{ structureChange: [] }>()

  const addTag = () => {
    tags.value = [...tags.value, { key: '', value: '' }]
    emit('structureChange')
  }

  const removeTag = (index: number) => {
    tags.value = tags.value.filter((_, i) => i !== index)
    emit('structureChange')
  }
</script>
