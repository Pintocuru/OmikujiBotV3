<!-- src/editor/parts/BaseDialog.vue -->
<!-- タイトル + ×ボタン + 本文 + (任意の)アクションだけを持つ薄いダイアログ。保存/キャンセルが要るときは BaseEditDialog を使う。
     helpTitle と #help スロットを渡すと、タイトル右にはてなボタンが出て説明ダイアログを開く -->
<template>
  <dialog ref="dialogRef" class="modal modal-bottom sm:modal-middle" @close="close" @cancel="onCancel">
    <template v-if="rendered">
      <div class="modal-box max-h-[90vh] overflow-y-auto text-base-content" :class="sizeClass[size]">
        <div class="flex items-center justify-between pb-2">
          <h3 class="text-lg font-bold flex items-center gap-2">
            <component :is="IconComponent" v-if="IconComponent" class="w-5 h-5" />
            {{ title }}
            <span v-if="helpTitle" class="tooltip tooltip-top" :data-tip="t('editorUi.help.open')">
              <button
                type="button"
                class="btn btn-ghost btn-circle btn-xs text-info"
                :aria-label="t('editorUi.help.open')"
                @click="helpOpen = true"
              >
                <CircleHelp class="w-4 h-4" />
              </button>
            </span>
          </h3>
          <button
            class="btn btn-sm btn-circle btn-ghost shrink-0"
            :aria-label="t('editorUi.dialog.close')"
            @click="close"
          >
            <X :size="16" />
          </button>
        </div>

        <slot />

        <!-- ヘルプの説明ダイアログ(自分自身を入れ子で使う) -->
        <BaseDialog v-if="helpTitle" v-model:open="helpOpen" :title="helpTitle" size="xl">
          <div class="space-y-3 text-sm">
            <slot name="help" />
          </div>
        </BaseDialog>

        <div v-if="$slots.actions" class="modal-action">
          <slot name="actions" />
        </div>
      </div>

      <form method="dialog" class="modal-backdrop">
        <button :aria-label="t('editorUi.dialog.close')" @click="onBackdropClick">
          {{ t('editorUi.dialog.close') }}
        </button>
      </form>
    </template>
  </dialog>
</template>

<script setup lang="ts">
  import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
  import { CircleHelp, X } from '@lucide/vue'
  import { useI18n } from 'vue-i18n'
  import { type LucideIconName, resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'

  const { t } = useI18n()

  // ヘルプの説明ダイアログに自分自身を使うため名前を付ける
  defineOptions({ name: 'BaseDialog' })

  const props = withDefaults(
    defineProps<{
      open: boolean
      title: string
      icon?: LucideIconName
      size?: 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | '6xl'
      /** true の間は、外側のクリックと Esc で閉じない(×ボタンでは閉じる)。編集中の内容を守りたいときに使う */
      persistent?: boolean
      /** 渡すとタイトル右にはてなボタンが出る。説明の中身は #help スロットに書く */
      helpTitle?: string
    }>(),
    { icon: undefined, size: '2xl', persistent: false, helpTitle: undefined }
  )

  const emit = defineEmits<{ 'update:open': [open: boolean] }>()

  // Tailwind が拾えるよう、クラス名は完全な文字列で書く
  const sizeClass = {
    xl: 'max-w-xl',
    '2xl': 'max-w-2xl',
    '3xl': 'max-w-3xl',
    '4xl': 'max-w-4xl',
    '5xl': 'max-w-5xl',
    '6xl': 'max-w-6xl',
  } as const

  const dialogRef = ref<HTMLDialogElement | null>(null)
  const helpOpen = ref(false)
  const IconComponent = computed(() => (props.icon ? resolveLucideIcon(props.icon) : null))

  // 中身(modal-box)を DOM に置いているか。open より少し長く true にして、閉じるアニメーションを見せる
  const rendered = ref(props.open)
  // DaisyUI の modal-box の transition(.3s)に合わせる
  const CLOSE_ANIMATION_MS = 300
  let unmountTimer: ReturnType<typeof setTimeout> | undefined

  onMounted(() => {
    if (props.open) dialogRef.value?.showModal()
  })
  onBeforeUnmount(() => clearTimeout(unmountTimer))

  watch(
    () => props.open,
    async (open) => {
      clearTimeout(unmountTimer)
      if (open) {
        // 閉じた状態の modal-box を先に描画・スタイル確定してから開く(でないと transition が走らない)
        rendered.value = true
        await nextTick()
        void dialogRef.value?.offsetHeight
        if (props.open) dialogRef.value?.showModal()
      } else {
        dialogRef.value?.close()
        unmountTimer = setTimeout(() => (rendered.value = false), CLOSE_ANIMATION_MS)
      }
    }
  )

  // 外側のクリック(form method=dialog の送信)を止めれば、ネイティブの close も起きない
  const onBackdropClick = (event: MouseEvent) => {
    if (props.persistent) event.preventDefault()
    else close()
  }
  const onCancel = (event: Event) => {
    if (props.persistent) event.preventDefault()
  }

  // Esc・×・バックドロップ・dialog.close() のどれでもここに来る。すでに閉じていれば何もしない
  const close = () => {
    if (props.open) emit('update:open', false)
  }
</script>
