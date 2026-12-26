<!-- src/common/LayerImage/ImagePreview.vue -->
<template>
  <div
    ref="triggerRef"
    role="button"
    tabindex="0"
    :aria-label="t('common.actions.enlargeImage')"
    class="cursor-pointer"
    @click="open"
    @keydown.enter.prevent="open"
    @keydown.space.prevent="open"
  >
    <LayerImage :layers="layers" :width="width" :animation="animation" />
  </div>

  <!-- native dialog で開く。親が dialog(top layer)の中でも、その上に重なる。
       body へ Teleport した通常要素は z-index を上げても top layer に勝てない -->
  <Teleport to="body">
    <dialog
      ref="dialogRef"
      :aria-label="t('common.actions.enlargeImage')"
      class="fixed inset-0 m-0 h-full max-h-none w-full max-w-none bg-black/60 p-0 outline-none backdrop:bg-transparent"
      @click.self="close"
      @close="showPreview = false"
    >
      <div v-if="showPreview" class="flex h-full items-center justify-center" @click.self="close">
        <div class="relative overflow-hidden rounded bg-white">
          <!-- 正方形コンテナに object-contain で収め、縦横比を維持したまま潰れないようにする -->
          <LayerImage :layers="layers" :size="256" />
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<script setup lang="ts">
  import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import { CharacterAnimationType } from '@/types/OmikujiData'

  defineProps<{
    layers: string[] | string
    width: number // 表示サイズ
    animation?: CharacterAnimationType
  }>()

  const { t } = useI18n()

  const showPreview = ref(false)
  const triggerRef = ref<HTMLElement | null>(null)
  const dialogRef = ref<HTMLDialogElement | null>(null)

  const open = () => {
    showPreview.value = true
  }
  const close = () => {
    showPreview.value = false
  }

  // Esc は native dialog が処理する(最前面のダイアログだけが閉じる)
  watch(showPreview, async (v) => {
    await nextTick()
    if (v) {
      if (!dialogRef.value?.open) dialogRef.value?.showModal()
    } else {
      if (dialogRef.value?.open) dialogRef.value.close()
      triggerRef.value?.focus()
    }
  })
  onBeforeUnmount(() => {
    if (dialogRef.value?.open) dialogRef.value.close()
  })
</script>

