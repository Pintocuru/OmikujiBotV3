<!-- src/editor/assets/characters/components/service/CharacterBase64Settings.vue -->
<template>
  <!-- Base64画像設定エリア -->
  <SettingItem
    icon="Image"
    labelKey="characterService.base64.label"
    :description="t('characterService.base64.desc', { size: imageSize })"
    containerClass=" flex-row items-center gap-2 mt-2"
  >
    <div class="flex flex-col sm:flex-row gap-4 items-start">
      <input
        ref="fileInput"
        type="file"
        class="file-input file-input-primary w-full"
        accept="image/*"
        @change="handleImageSelect"
      />
      <div class="pr-4">
        <div v-if="modelValue.imageBase64" class="relative">
          <img
            :src="modelValue.imageBase64"
            alt=""
            class="h-24 w-24 rounded border-2 border-primary bg-white object-cover"
          />
          <div class="tooltip tooltip-top absolute -top-1 -right-1" :data-tip="t('characterService.base64.reset')">
            <button
              class="btn btn-sm btn-circle btn-error"
              @click="resetBase64Image"
              :aria-label="t('characterService.base64.reset')"
            >
              <X class="w-4 h-4" />
            </button>
          </div>
        </div>
        <div
          v-else
          class="flex h-24 w-24 items-center justify-center rounded border-2 border-dashed border-base-300 bg-base-200"
        >
          <ImageIcon class="w-6 h-6 text-base-content/60" />
        </div>
      </div>
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref } from 'vue'
  import { DisplayOptionType } from '@/types/OmikujiData/'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import { X, ImageIcon } from '@lucide/vue'

  const { t } = useI18n()

  const props = defineProps<{
    modelValue: DisplayOptionType
    backgroundColor?: string // 透明部分の背景色。省略時は '#ccc'
    onUpdate: (value: DisplayOptionType) => void
  }>()

  // 画像サイズの設定 16 / 24 / 32
  const imageSize = 24

  // ファイル入力の参照
  const fileInput = ref<HTMLInputElement>()

  // Base64画像のリセット
  const resetBase64Image = () => {
    props.onUpdate({ ...props.modelValue, imageBase64: '' })
    if (fileInput.value) fileInput.value.value = ''
  }

  // 画像ファイル選択時の処理
  const handleImageSelect = (event: Event) => {
    const target = event.target as HTMLInputElement
    const file = target.files?.[0]
    if (file) resizeImageToBase64(file)
  }

  // 画像を指定サイズにリサイズしてBase64に変換
  const resizeImageToBase64 = (file: File) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        canvas.width = imageSize
        canvas.height = imageSize

        // 透明部分は背景色で塗る
        ctx.fillStyle = props.backgroundColor ?? '#ccc'
        ctx.fillRect(0, 0, imageSize, imageSize)

        // 歪まないように、中央を正方形に切り抜いて縮小する
        const side = Math.min(img.width, img.height)
        ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, imageSize, imageSize)

        props.onUpdate({
          ...props.modelValue,
          imageBase64: canvas.toDataURL('image/png'),
        })
      }

      img.src = e.target?.result as string
    }

    reader.readAsDataURL(file)
  }
</script>
