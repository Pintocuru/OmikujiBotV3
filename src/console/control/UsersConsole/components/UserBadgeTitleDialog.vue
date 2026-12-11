<!-- src/console/control/UsersConsole/components/UserBadgeTitleDialog.vue -->
<!-- ユーザーごとの二つ名 (title)・アプリ付与バッジ・汎用タグを編集する。バッジは差分、タグは全体を保存する -->
<!-- 開くときに渡したユーザーの内容を下書きにする (開いている間に一覧が更新されても、下書きは変わらない) -->
<template>
  <ModalDialog ref="modalDialogRef" :title="t('usersConsole.editor.title', { userName: target?.userName ?? '' })">
    <section class="mt-4">
      <label class="form-control">
        <span class="label-text mb-1 text-sm font-semibold">{{ t('usersConsole.editor.titleLabel') }}</span>
        <input
          v-model="draftTitle"
          type="text"
          class="input input-bordered input-sm w-full"
          :maxlength="USER_TITLE_MAX_LENGTH"
          :placeholder="t('usersConsole.editor.titlePlaceholder')"
          @keydown.enter="onEnter($event, save)"
        />
      </label>
    </section>

    <BadgeEditor ref="badgeEditor" v-model="draftBadges" class="mt-5" />
    <TagEditor v-model="draftTags" :error="tagError" class="mt-5" @structureChange="tagError = ''" />

    <template #actions>
      <button class="btn btn-ghost btn-sm" @click="close">{{ t('common.dialog.cancel') }}</button>
      <button class="btn btn-primary btn-sm" @click="save">{{ t('common.dialog.save') }}</button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref } from 'vue'
  import { USER_TAG_KEY_MAX_LENGTH, USER_TAG_VALUE_MAX_LENGTH, type UserListItemType } from '@/types/api'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import BadgeEditor from './BadgeEditor.vue'
  import TagEditor from './TagEditor.vue'
  import { diffBadges, type BadgeDiff } from '../scripts/badgeDiff'
  import {
    buildUserTags,
    sameUserTags,
    userTagEntries,
    type UserTagDraft,
    type UserTagDraftError,
  } from '../scripts/userTags'
  import { USER_TITLE_MAX_LENGTH } from '../scripts/usersConsoleConstants'

  const { t } = useI18n()

  // 変更した分だけを渡す (title / tags は変えたときだけ、バッジは追加・削除の差分)
  const emit = defineEmits<{
    save: [userId: string, changes: { title?: string; badges: BadgeDiff; tags?: Record<string, string> }]
  }>()

  const modalDialogRef = ref<InstanceType<typeof ModalDialog>>()
  const badgeEditor = ref<InstanceType<typeof BadgeEditor>>()
  const target = ref<UserListItemType | null>(null)
  const draftBadges = ref<UserListItemType['badges']>([])
  const draftTitle = ref('')
  const draftTags = ref<UserTagDraft[]>([])
  const tagError = ref('')

  const tagErrorMessage = (error: UserTagDraftError): string => {
    switch (error) {
      case 'empty-key':
        return t('usersConsole.editor.tagEmptyKeyError')
      case 'key-too-long':
        return t('usersConsole.editor.tagKeyTooLongError', { max: USER_TAG_KEY_MAX_LENGTH })
      case 'unsafe-key':
        return t('usersConsole.editor.tagUnsafeKeyError')
      case 'value-too-long':
        return t('usersConsole.editor.tagValueTooLongError', { max: USER_TAG_VALUE_MAX_LENGTH })
      case 'duplicate-key':
        return t('usersConsole.editor.tagDuplicateKeyError')
    }
  }

  const open = (user: UserListItemType) => {
    target.value = user
    draftBadges.value = user.badges.map((badge) => ({ ...badge }))
    draftTitle.value = user.title
    draftTags.value = userTagEntries(user.tags)
    tagError.value = ''
    badgeEditor.value?.reset()
    modalDialogRef.value?.open()
  }

  const close = () => modalDialogRef.value?.close()

  const save = () => {
    const user = target.value
    if (!user) return
    const builtTags = buildUserTags(draftTags.value)
    if (builtTags.error) {
      tagError.value = tagErrorMessage(builtTags.error)
      return
    }
    const title = draftTitle.value.trim()
    emit('save', user.userId, {
      ...(title !== user.title ? { title } : {}),
      badges: diffBadges(user.badges, draftBadges.value),
      ...(sameUserTags(user.tags, builtTags.tags) ? {} : { tags: builtTags.tags }),
    })
    close()
  }

  defineExpose({ open })
</script>
