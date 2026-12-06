<!-- src/console/control/UsersConsole/components/BadgeEditor.vue -->
<!-- ユーザーのアプリ付与バッジの一覧と、画像からの追加 (UserBadgeTitleDialog の一部)。変更は v-model の一覧に反映する -->
<template>
  <section>
    <h4 class="mb-2 text-sm font-semibold">{{ t('usersConsole.editor.badges') }}</h4>
    <ul v-if="badges.length > 0" class="mb-3 flex flex-wrap gap-3">
      <li
        v-for="(badge, index) in badges"
        :key="draftKeyOf(badge)"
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
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Plus, X } from '@lucide/vue'
  import type { UserListItemType } from '@/types/api'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import {
    BADGE_IMAGE_ACCEPT,
    MAX_BADGE_IMAGE_EDGE,
    MAX_BADGE_IMAGE_MB,
    resizeBadgeImage,
    validateBadgeImageFile,
  } from '../scripts/badgeImage'
  import { draftKeyOf } from '../scripts/draftKey'

  type Badges = UserListItemType['badges']

  const { t } = useI18n()
  const badges = defineModel<Badges>({ required: true })

  const fileInput = ref<HTMLInputElement>()
  const badgeLabel = ref('')
  const pendingImage = ref('')
  const imageError = ref('')

  /** 追加の入力欄を空に戻す (ダイアログを開き直すとき) */
  const reset = () => {
    badgeLabel.value = ''
    pendingImage.value = ''
    imageError.value = ''
    if (fileInput.value) fileInput.value.value = ''
  }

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
    badges.value = [...badges.value, { url: pendingImage.value, label }]
    reset()
  }

  const removeBadge = (index: number) => {
    badges.value = badges.value.filter((_, i) => i !== index)
  }

  defineExpose({ reset })
</script>
