<!-- src/console/control/UsersConsole/components/UserBadgeTitleDialog.vue -->
<!-- ユーザーごとの二つ名 (title)・アプリ付与バッジを編集する。変更した分だけを差分で保存する -->
<template>
  <dialog ref="dialogRef" class="modal">
    <div class="modal-box max-w-lg">
      <h3 class="text-lg font-bold">{{ usersMessages.editor.title(user?.userName ?? '') }}</h3>

      <section class="mt-4">
        <label class="form-control">
          <span class="label-text mb-1 text-sm font-semibold">{{ usersMessages.editor.titleLabel }}</span>
          <input
            v-model="draftTitle"
            type="text"
            class="input input-bordered input-sm w-full"
            :maxlength="usersMessages.editor.titleMaxLength"
            :placeholder="usersMessages.editor.titlePlaceholder"
            @keydown.enter="onEnter($event, save)"
          />
        </label>
      </section>

      <section class="mt-5">
        <h4 class="mb-2 text-sm font-semibold">{{ usersMessages.editor.badges }}</h4>
        <ul v-if="draftBadges.length > 0" class="mb-3 flex flex-wrap gap-3">
          <li
            v-for="(badge, index) in draftBadges"
            :key="index"
            class="flex items-center gap-2 rounded-box bg-base-200 p-2"
          >
            <img :src="badge.url" alt="" class="h-8 w-8 object-contain" />
            <span class="max-w-32 truncate text-sm" :title="badge.label">{{ badge.label }}</span>
            <button
              class="btn btn-ghost btn-xs btn-square text-error"
              :aria-label="usersMessages.editor.removeBadge(badge.label)"
              @click="removeBadge(index)"
            >
              <X class="h-4 w-4" />
            </button>
          </li>
        </ul>
        <p v-else class="mb-3 text-xs opacity-60">{{ usersMessages.editor.noBadges }}</p>

        <div class="flex flex-col gap-2 rounded-box border border-base-300 p-3">
          <label class="form-control w-full">
            <span class="label-text mb-1 text-xs">{{ usersMessages.editor.image }}</span>
            <input
              ref="fileInput"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              class="file-input file-input-bordered file-input-sm w-full"
              @change="onImageSelected"
            />
          </label>
          <p v-if="imageError" class="text-xs text-error">{{ imageError }}</p>
          <div class="flex items-center gap-2">
            <img v-if="pendingImage" :src="pendingImage" alt="" class="h-10 w-10 object-contain" />
            <input
              v-model="badgeLabel"
              type="text"
              class="input input-bordered input-sm min-w-0 grow"
              :placeholder="usersMessages.editor.badgeLabel"
              @keydown.enter="onEnter($event, addBadge)"
            />
            <button class="btn btn-primary btn-sm" :disabled="!pendingImage || !badgeLabel.trim()" @click="addBadge">
              {{ usersMessages.editor.addBadge }}
            </button>
          </div>
          <p class="text-xs opacity-60">{{ usersMessages.editor.imageHint }}</p>
        </div>
      </section>

      <div class="modal-action">
        <button class="btn btn-ghost btn-sm" @click="close">{{ usersMessages.teamNameDialog.cancel }}</button>
        <button class="btn btn-primary btn-sm" @click="save">{{ usersMessages.teamNameDialog.save }}</button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button>close</button></form>
  </dialog>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import type { UserListItemType } from '@/types/api'
  import { X } from '@lucide/vue'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { diffBadges, type BadgeDiff } from '../scripts/badgeDiff'
  import { MAX_BADGE_IMAGE_EDGE, validateBadgeImageFile } from '../scripts/badgeImage'

  const props = defineProps<{ user: UserListItemType | null }>()
  // 変更した分だけを渡す (title は変えたときだけ、バッジは追加・削除の差分)
  const emit = defineEmits<{
    save: [userId: string, changes: { title?: string; badges: BadgeDiff }]
  }>()

  const dialogRef = ref<HTMLDialogElement>()
  const fileInput = ref<HTMLInputElement>()
  const draftBadges = ref<UserListItemType['badges']>([])
  const draftTitle = ref('')
  const badgeLabel = ref('')
  const pendingImage = ref('')
  const imageError = ref('')

  const open = () => {
    if (!props.user) return
    draftBadges.value = props.user.badges.map((badge) => ({ ...badge }))
    draftTitle.value = props.user.title
    badgeLabel.value = ''
    pendingImage.value = ''
    imageError.value = ''
    if (fileInput.value) fileInput.value.value = ''
    dialogRef.value?.showModal()
  }

  const close = () => dialogRef.value?.close()

  const readBadgeImage = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onerror = () => reject(new Error(usersMessages.editor.imageReadError))
      reader.onload = () => {
        if (typeof reader.result !== 'string') {
          reject(new Error(usersMessages.editor.imageReadError))
          return
        }
        const image = new Image()
        image.onerror = () => reject(new Error(usersMessages.editor.imageReadError))
        image.onload = () => {
          const scale = Math.min(1, MAX_BADGE_IMAGE_EDGE / Math.max(image.width, image.height))
          const canvas = document.createElement('canvas')
          canvas.width = Math.max(1, Math.round(image.width * scale))
          canvas.height = Math.max(1, Math.round(image.height * scale))
          const context = canvas.getContext('2d')
          if (!context) {
            reject(new Error(usersMessages.editor.imageReadError))
            return
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height)
          resolve(canvas.toDataURL('image/png'))
        }
        image.src = reader.result
      }
      reader.readAsDataURL(file)
    })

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
          ? usersMessages.editor.imageTypeError
          : usersMessages.editor.imageSizeError
      target.value = ''
      return
    }
    try {
      pendingImage.value = await readBadgeImage(file)
    } catch {
      imageError.value = usersMessages.editor.imageReadError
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

  const save = () => {
    if (!props.user) return
    const title = draftTitle.value.trim()
    emit('save', props.user.userId, {
      ...(title !== props.user.title ? { title } : {}),
      badges: diffBadges(props.user.badges, draftBadges.value),
    })
    close()
  }

  defineExpose({ open })
</script>
