<!-- src/console/control/UsersConsole/components/UserBadgeTitleDialog.vue -->
<!-- ユーザーごとの二つ名 (title)・アプリ付与バッジ・汎用タグを編集する。バッジは差分、タグは全体を保存する -->
<template>
  <ModalDialog ref="modalDialogRef" :title="t('usersConsole.editor.title', { userName: user?.userName ?? '' })">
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

    <section class="mt-5">
      <h4 class="mb-2 text-sm font-semibold">{{ t('usersConsole.editor.badges') }}</h4>
      <ul v-if="draftBadges.length > 0" class="mb-3 flex flex-wrap gap-3">
        <li
          v-for="(badge, index) in draftBadges"
          :key="index"
          class="flex items-center gap-2 rounded-box bg-base-200 p-2"
        >
          <img :src="badge.url" alt="" class="h-6 w-6 object-contain" />
          <span class="max-w-32 truncate text-sm" :title="badge.label">{{ badge.label }}</span>
          <button
            class="btn btn-ghost btn-xs btn-square text-error"
            :aria-label="t('usersConsole.editor.removeBadge', { label: badge.label })"
            @click="removeBadge(index)"
          >
            <X class="h-4 w-4" />
          </button>
        </li>
      </ul>
      <p v-else class="mb-3 text-xs opacity-60">{{ t('usersConsole.editor.noBadges') }}</p>

      <div class="flex flex-col gap-2 rounded-box border border-base-300 p-3">
        <label class="form-control w-full">
          <span class="label-text mb-1 text-xs">{{ t('usersConsole.editor.image') }}</span>
          <input
            ref="fileInput"
            type="file"
            :accept="BADGE_IMAGE_ACCEPT"
            class="file-input file-input-bordered file-input-sm w-full"
            @change="onImageSelected"
          />
        </label>
        <p v-if="imageError" class="text-xs text-error">{{ imageError }}</p>
        <div class="flex items-center gap-2">
          <img v-if="pendingImage" :src="pendingImage" alt="" class="h-6 w-6 object-contain" />
          <input
            v-model="badgeLabel"
            type="text"
            class="input input-bordered input-sm min-w-0 grow"
            :placeholder="t('usersConsole.editor.badgeLabel')"
            @keydown.enter="onEnter($event, addBadge)"
          />
          <button
            class="btn btn-primary btn-sm btn-square"
            :disabled="!pendingImage || !badgeLabel.trim()"
            :aria-label="t('usersConsole.common.add')"
            :title="t('usersConsole.common.add')"
            @click="addBadge"
          >
            <Plus class="h-4 w-4" />
          </button>
        </div>
        <p class="text-xs opacity-60">
          {{ t('usersConsole.editor.imageHint', { maxMb: MAX_BADGE_IMAGE_MB, edge: MAX_BADGE_IMAGE_EDGE }) }}
        </p>
      </div>
    </section>

    <section class="mt-5">
      <h4 class="mb-2 text-sm font-semibold">{{ t('usersConsole.editor.tags') }}</h4>
      <ul v-if="draftTags.length > 0" class="mb-3 flex flex-col gap-2">
        <li v-for="(tag, index) in draftTags" :key="index" class="flex items-center gap-2">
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
      <p v-if="tagError" class="mt-2 text-xs text-error">{{ tagError }}</p>
      <p class="mt-2 text-xs opacity-60">{{ t('usersConsole.editor.tagsResetHint') }}</p>
    </section>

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
  import { Plus, X } from '@lucide/vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import { diffBadges, type BadgeDiff } from '../scripts/badgeDiff'
  import { buildUserTags, sameUserTags, userTagDrafts, type UserTagDraft } from '../scripts/userTags'
  import {
    BADGE_IMAGE_ACCEPT,
    MAX_BADGE_IMAGE_EDGE,
    MAX_BADGE_IMAGE_MB,
    resizeBadgeImage,
    validateBadgeImageFile,
  } from '../scripts/badgeImage'
  import { USER_TITLE_MAX_LENGTH } from '../scripts/usersConsoleConstants'

  const { t } = useI18n()

  const props = defineProps<{ user: UserListItemType | null }>()
  // 変更した分だけを渡す (title / tags は変えたときだけ、バッジは追加・削除の差分)
  const emit = defineEmits<{
    save: [userId: string, changes: { title?: string; badges: BadgeDiff; tags?: Record<string, string> }]
  }>()

  const modalDialogRef = ref<InstanceType<typeof ModalDialog>>()
  const fileInput = ref<HTMLInputElement>()
  const draftBadges = ref<UserListItemType['badges']>([])
  const draftTitle = ref('')
  const badgeLabel = ref('')
  const pendingImage = ref('')
  const imageError = ref('')
  const draftTags = ref<UserTagDraft[]>([])
  const tagError = ref('')

  const open = () => {
    if (!props.user) return
    draftBadges.value = props.user.badges.map((badge) => ({ ...badge }))
    draftTitle.value = props.user.title
    badgeLabel.value = ''
    pendingImage.value = ''
    imageError.value = ''
    draftTags.value = userTagDrafts(props.user.tags)
    tagError.value = ''
    if (fileInput.value) fileInput.value.value = ''
    modalDialogRef.value?.open()
  }

  const close = () => modalDialogRef.value?.close()

  const onImageSelected = async (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    pendingImage.value = ''
    imageError.value = ''
    if (!file) return
    const validationError = validateBadgeImageFile(file)
    if (validationError) {
      imageError.value =
        validationError === 'unsupported-type'
          ? t('usersConsole.editor.imageTypeError')
          : t('usersConsole.editor.imageSizeError', { maxMb: MAX_BADGE_IMAGE_MB })
      target.value = ''
      return
    }
    try {
      pendingImage.value = await resizeBadgeImage(file)
    } catch {
      imageError.value = t('usersConsole.editor.imageReadError')
      target.value = ''
    }
  }

  const addBadge = () => {
    const label = badgeLabel.value.trim()
    if (!pendingImage.value || !label) return
    draftBadges.value = [...draftBadges.value, { url: pendingImage.value, label }]
    pendingImage.value = ''
    badgeLabel.value = ''
    imageError.value = ''
    if (fileInput.value) fileInput.value.value = ''
  }

  const removeBadge = (index: number) => {
    draftBadges.value = draftBadges.value.filter((_, i) => i !== index)
  }

  const addTag = () => {
    draftTags.value = [...draftTags.value, { key: '', value: '' }]
    tagError.value = ''
  }

  const removeTag = (index: number) => {
    draftTags.value = draftTags.value.filter((_, i) => i !== index)
    tagError.value = ''
  }

  const save = () => {
    if (!props.user) return
    const builtTags = buildUserTags(draftTags.value)
    if (builtTags.error) {
      tagError.value =
        builtTags.error === 'empty-key'
          ? t('usersConsole.editor.tagEmptyKeyError')
          : builtTags.error === 'key-too-long'
            ? t('usersConsole.editor.tagKeyTooLongError', { max: USER_TAG_KEY_MAX_LENGTH })
            : builtTags.error === 'unsafe-key'
              ? t('usersConsole.editor.tagUnsafeKeyError')
              : builtTags.error === 'value-too-long'
                ? t('usersConsole.editor.tagValueTooLongError', { max: USER_TAG_VALUE_MAX_LENGTH })
                : t('usersConsole.editor.tagDuplicateKeyError')
      return
    }
    const title = draftTitle.value.trim()
    emit('save', props.user.userId, {
      ...(title !== props.user.title ? { title } : {}),
      badges: diffBadges(props.user.badges, draftBadges.value),
      ...(sameUserTags(props.user.tags, builtTags.tags) ? {} : { tags: builtTags.tags }),
    })
    close()
  }

  defineExpose({ open })
</script>
