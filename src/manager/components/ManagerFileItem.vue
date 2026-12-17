<!-- src/manager/components/ManagerFileItem.vue -->
<template>
  <div class="flex items-center justify-between bg-base-300 rounded p-2 text-sm">
    <div class="flex-1 min-w-0">
      <div
        class="flex items-center"
        :title="metaTip"
      >
        <!-- ファイル名 -->
        <span class="font-medium">{{ file.displayName }}</span>
        <span v-if="file.meta" class="ml-2 text-xs opacity-60 truncate">{{ file.meta.version }}</span>
      </div>
      <!-- 説明 -->
      <div v-if="file.meta?.description" class="text-[10px] opacity-70 line-clamp-1">{{ file.meta.description }}</div>
      <!-- 更新日時 -->
      <div class="flex flex-wrap items-center pt-1 gap-1 text-xs">
        <span>{{ formatFileDate(file.modified) }}</span>
        <span v-if="status === 'ver2'" class="badge badge-warning badge-xs">Ver2</span>
        <span v-else-if="status === 'ver3'" class="badge badge-error text-error-content badge-xs">
          {{ t('manager.files.legacy') }}
        </span>
        <span v-else-if="status === 'unsupported'" class="badge badge-error badge-xs">
          {{ t('manager.files.unsupported') }}
        </span>
        <!-- このビルドに無い UI / gameScript / レイアウトを使っている -->
        <span
          v-if="buildMismatchTip"
          class="badge badge-error badge-xs tooltip tooltip-top"
          :data-tip="buildMismatchTip"
        >
          {{ t('manager.files.buildUnsupported') }}
        </span>
        <span
          v-else-if="layoutRepairTip"
          class="badge badge-error badge-xs tooltip tooltip-top"
          :data-tip="buildMismatchTip"
        >
          {{ t('manager.files.buildUnsupported') }}
        </span>
      </div>
    </div>

    <div class="flex gap-1 ml-2 shrink-0">
      <!-- 設定を読み込む -->
      <button
        @click="onApply"
        :disabled="
          managerStore.isLoading || managerStore.isAnyLoading || status === 'unsupported' || !!buildMismatchTip
        "
        class="btn btn-xs btn-primary tooltip tooltip-top"
        :data-tip="
          buildMismatchTip ??
          layoutRepairTip ??
          (status === 'unsupported' ? t('manager.files.unsupportedTip') : t('manager.files.load'))
        "
      >
        <Download class="w-3 h-3" />
      </button>

      <FileMenuDropdown
        :file="file"
        :folders="availableFolders"
        :current-folder="file.folder"
        :show-move="isDev"
        :scope="scope"
        :disable-delete="managerStore.isDeletingFile(file.name, scope) || managerStore.isAnyLoading"
        :disabled="managerStore.isAnyLoading"
        @move="(folder) => managerStore.moveFile(file.name, folder, scope)"
        @duplicate="managerStore.duplicateFile(file.name, scope)"
        @delete="managerStore.deleteFile(file.name, scope)"
        @rename="(name) => managerStore.renameFile(file.name, name, scope)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { FileItem } from '@/manager/types'
  import type { PresetScope } from '@server/api/actions'
  import { isDev } from '@/common/AppEnv'
  import FileMenuDropdown from './FileMenuDropdown.vue'
  import { useManagerStore } from '@/manager/stores/useManagerStore'
  import { getDataVersionStatus } from '@/manager/services/apiServiceUtils'
  import { findUnsupported, formatBuildMismatchMessage } from '@/common/buildValidation/validateAgainstBuild'
  import { Download } from '@lucide/vue'

  const props = withDefaults(
    defineProps<{
      file: FileItem
      formatFileDate: (date: string) => string
      availableFolders: string[]
      scope?: PresetScope
    }>(),
    { scope: 'data' }
  )

  const emit = defineEmits<{ opened: [] }>()

  // マウスオーバーでパッケージ名・バージョン・説明を表示する(タグ・作者は出さない)
  const metaTip = computed(() =>
    props.file.meta
      ? [props.file.meta.name, props.file.meta.version, props.file.meta.description].filter(Boolean).join('\n')
      : undefined
  )

  const { t } = useI18n()
  const managerStore = useManagerStore()

  // 読み込めたら親(ダイアログ)に知らせる。同じファイルを読み直しても閉じられるよう、戻り値で判定する
  const onApply = async () => {
    if (await managerStore.applyConfigFile(props.file.name, props.scope)) emit('opened')
  }
  // meta が無いファイルは状態なし(従来どおり読み込める)
  const status = computed(() => (props.file.meta ? getDataVersionStatus(props.file.meta.dataVersion) : null))

  // 製品版では未登録機能を含むデータを拒否する。開発版だけ整理のため開ける
  // (判定できないものは従来どおり押せる。読み込み時の validateAgainstBuild が最終的に弾く)
  const unsupported = computed(() => (props.file.requirements ? findUnsupported(props.file.requirements) : []))

  const buildMismatchTip = computed(() => {
    if (isDev || unsupported.value.length === 0) return undefined
    return formatBuildMismatchMessage(unsupported.value, (key, values) => t(key, values ?? {}))
  })

  // 開発版だけ、未対応データも整理のため開ける(レイアウトは既定へ寄せる)
  const layoutRepairTip = computed(() => {
    if (!isDev || unsupported.value.length === 0) return undefined
    return t('manager.files.devOpenTip', {
      details: formatBuildMismatchMessage(unsupported.value, (key, values) => t(key, values ?? {})),
    })
  })
</script>
