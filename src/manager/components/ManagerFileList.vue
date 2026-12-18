<!-- src/manager/components/ManagerFileList.vue -->
<template>
  <div class="card bg-base-200 p-2 space-y-2">
    <template v-if="files.length > 0">
      <div v-if="blocks.length === 0" class="text-xs opacity-70 text-center py-4">
        {{ t('manager.files.noMatch') }}
      </div>
      <template v-for="block in blocks" :key="block.key">
        <!-- ルート直下 -->
        <div v-if="block.type === 'files'" class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-1">
          <ManagerFileItem
            v-for="file in block.files"
            :key="file.name"
            :file="file"
            :available-folders="folders"
            :scope="scope"
            @opened="emit('opened')"
            @partial-load="onPartialLoad(file)"
          />
        </div>

        <!-- フォルダグループ（デフォルト閉じ） -->
        <div v-else>
          <button
            class="flex items-center gap-1 text-xs font-bold opacity-70 hover:opacity-100 w-full text-left mb-1"
            @click="toggleFolder(block.folder)"
          >
            <component :is="isOpen(block.folder) ? ChevronDown : ChevronRight" class="w-3 h-3" />
            <Folder class="w-3 h-3" />
            {{ block.folder }}
            <span class="opacity-50">（{{ block.files.length }}）</span>
          </button>

          <div v-if="isOpen(block.folder)" class="grid grid-cols-2 md:grid-cols-3 gap-1 pl-2">
            <ManagerFileItem
              v-for="file in block.files"
              :key="file.name"
              :file="file"
              :available-folders="folders"
              :scope="scope"
              @opened="emit('opened')"
              @partial-load="onPartialLoad(file)"
            />
          </div>
        </div>
      </template>
    </template>

    <div v-else-if="!isLoading" class="text-xs opacity-70 text-center py-4">
      {{ t('manager.files.empty') }}
    </div>

    <div v-else class="text-xs opacity-70 text-center py-4">
      <span class="loading loading-spinner loading-xs mr-2"></span>
      {{ t('manager.files.loading') }}
    </div>

    <!-- 部分読み込みのプレビュー (一覧で1つだけ持つ) -->
    <ConfigImportModal v-if="importManager.showPreviewModal.value" :import-manager="importManager" />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useManagerStore } from '@/manager/stores/useManagerStore'
  import ManagerFileItem from './ManagerFileItem.vue'
  import { scopedKey } from '@/manager/services/apiServiceUtils'
  import type { FileItem } from '@/manager/types'
  import type { PresetScope } from '@server/api/actions'
  import { useImportManager } from '@/editor/helpers/presetsImport/composables/useImportManager'
  import ConfigImportModal from '@/editor/helpers/presetsImport/ConfigImportModal.vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import { Folder, ChevronDown, ChevronRight } from '@lucide/vue'

  // scope: 本家の一覧 (data) か、Product の一覧 (product。開発用)
  const props = withDefaults(defineProps<{ scope?: PresetScope }>(), { scope: 'data' })
  const emit = defineEmits<{ opened: [] }>()

  const { t } = useI18n()
  const managerStore = useManagerStore()
  const importManager = useImportManager()

  const isProduct = computed(() => props.scope === 'product')
  const files = computed(() => (isProduct.value ? managerStore.productFiles : managerStore.availableFiles))
  const blocks = computed(() => (isProduct.value ? managerStore.productFileBlocks : managerStore.fileBlocks))
  const folders = computed(() => (isProduct.value ? managerStore.productFolderNames : managerStore.folderNames))
  // Product の一覧は、本家と別のサーバー呼び出しなので、読み込み中の表示は出さない
  const isLoading = computed(() => !isProduct.value && managerStore.isLoadingFileList)

  // 検索中は該当ファイルを見逃さないよう、全フォルダを開いて表示する
  const isOpen = (folder: string) =>
    managerStore.searchQuery.trim() !== '' || managerStore.openFolders.has(scopedKey(folder, props.scope))

  // 部分読み込み
  const onPartialLoad = async (file: FileItem) => {
    if (importManager.isLoading.value) return

    try {
      const fileData = await managerStore.fetchFileData(file.name, props.scope)
      const result = await importManager.loadFromJsonData(fileData)

      if (!result.success) {
        if (result.error === 'invalid-metadata') {
          await dialog.alert({
            tone: 'error',
            title: t('manager.messages.invalidFile'),
            text: t('manager.messages.notOmikujiData'),
          })
        } else {
          await dialog.alert({
            tone: 'error',
            title: t('manager.messages.loadError'),
            text: result.error || t('manager.messages.unknownError'),
          })
        }
        return
      }

      importManager.generatePreview()
      importManager.openPreviewModal()
    } catch (error) {
      console.error('Partial load error:', error)

      await dialog.alert({
        tone: 'error',
        title: t('manager.messages.loadFailed'),
        text: t('manager.messages.checkConsole'),
      })
    }
  }

  const toggleFolder = (folder: string) => {
    const key = scopedKey(folder, props.scope)
    if (managerStore.openFolders.has(key)) {
      managerStore.openFolders.delete(key)
    } else {
      managerStore.openFolders.add(key)
    }
  }
</script>
