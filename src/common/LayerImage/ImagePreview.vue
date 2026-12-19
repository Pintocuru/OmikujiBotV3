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

  <!-- 祖先の transform / overflow の影響を受けないよう、body 直下に出す -->
  <Teleport to="body">
    <Transition name="fade">
      <div
        v-if="showPreview"
        ref="overlayRef"
        role="dialog"
        aria-modal="true"
        tabindex="-1"
        :aria-label="t('common.actions.enlargeImage')"
        class="fixed inset-0 bg-black/60 flex items-center justify-center z-50 outline-none"
        @click.self="close"
      >
        <div class="relative bg-white rounded overflow-hidden">
          <!-- 正方形コンテナに object-contain で収め、縦横比を維持したまま潰れないようにする -->
          <LayerImage :layers="layers" :size="256" />
        </div>
      </div>
    </Transition>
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
  const overlayRef = ref<HTMLElement | null>(null)

  const open = () => {
    showPreview.value = true
  }
  const close = () => {
    showPreview.value = false
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') close()
  }

  watch(showPreview, async (v) => {
    if (v) {
      window.addEventListener('keydown', onKeyDown)
      // キーボード操作で開いたとき、フォーカスをダイアログへ移す(閉じたら、開いた要素へ戻す)
      await nextTick()
      overlayRef.value?.focus()
    } else {
      window.removeEventListener('keydown', onKeyDown)
      triggerRef.value?.focus()
    }
  })
  onBeforeUnmount(() => window.removeEventListener('keydown', onKeyDown))
</script>

<style scoped>
  .fade-enter-active,
  .fade-leave-active {
    transition: opacity 0.2s;
  }
  .fade-enter-from,
  .fade-leave-to {
    opacity: 0;
  }
</style>
