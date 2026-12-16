// src/editor/shell/useSaveActions.ts
import { computed, Component } from 'vue'
import { storeToRefs } from 'pinia'
import { FileDown, FilePlus, HardDriveUpload, Package } from '@lucide/vue'
import { dialog } from '@/common/Dialog/dialogState'
import { isDev, showProductPresets } from '@/common/AppEnv'
import i18n from '@/i18n/editorI18n'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { useManagerStore } from '@/manager/stores/useManagerStore'
import { useConfigExport } from '@/editor/helpers/presetsExport/useConfigExport'
import { ensureJsonExtension, generateDateFileName } from '@/manager/services/apiServiceUtils'
import type { PresetScope } from '@server/api/actions'

type SaveAction = {
  id: string
  label: string
  run: () => void | Promise<unknown>
}

type PrimaryAction = SaveAction & {
  class: string
  tip: string
  disabled: boolean
  /** サーバーが使えず、設定の出力しか選べないときに大きく出す */
  large: boolean
}

type MenuAction = SaveAction & { icon: Component }

const t = (key: string, named?: Record<string, unknown>) => (named ? i18n.global.t(key, named) : i18n.global.t(key))

/**
 * 上部バーの保存ボタンの出し分け。優先順: ジェネレーター用に保存 > プリセットとして保存 > 設定を出力(js) > omikujiData.js に保存
 *
 * - サーバー未接続: 「設定を出力(js)」だけ(大きく表示)
 * - 製品版(プラグインサーバー): 主=ジェネレーター用に保存 / メニュー=プリセットとして保存・設定を出力(js)
 * - 開発版(Express)で読み込み中ファイルあり: 主=そのファイルの上書き保存 / メニュー=プリセットとして保存・設定を出力(js)・omikujiData.js に保存
 * - 開発版(Express)でファイル未読込: 主=プリセットとして保存 / メニュー=設定を出力(js)・omikujiData.js に保存
 * - 読み込み中のファイルが Product プリセットなら、上書き保存の対象はその Product プリセット (保存メニューに「Product プリセットとして保存」も出る。VITE_SHOW_PRODUCT_PRESETS=true の開発版のみ)
 */
export const useSaveActions = () => {
  const omikujiStore = useOmikujiStore()
  const { hasChanged } = storeToRefs(omikujiStore)
  const managerStore = useManagerStore()
  const { isServerConnected, isExpressMode, saveFileName, saveScope, isSaving } = storeToRefs(managerStore)
  const { isExporting, exportFile } = useConfigExport()

  const isBusy = computed(() => isSaving.value || isExporting.value)

  const exportAction = computed<SaveAction>(() => ({
    id: 'export',
    label: t('navigation.exportConfig'),
    run: () => exportFile('config'),
  }))

  // プリセット(presets 配下のファイル)として名前を付けて保存し、そのまま開く (Product は開発用。文言は日本語直書き)
  const saveAsPresetTo = async (scope: PresetScope) => {
    const isProduct = scope === 'product'
    const files = isProduct ? managerStore.productFiles : managerStore.availableFiles
    const taken = new Set(files.map((file) => file.name.toLowerCase()))
    const input = await dialog.prompt({
      title: isProduct ? 'Product プリセットとして保存' : t('shell.save.preset'),
      text: isProduct ? 'Product プリセットの名前を入力してください' : t('shell.save.presetPrompt'),
      defaultValue: generateDateFileName(),
      confirmLabel: isProduct ? '保存' : t('common.actions.save'),
      validate: (value: string) => {
        const name = value.trim()
        if (!name) return t('shell.save.presetNameEmpty')
        if (/[\\/:*?"<>|]/.test(name)) return t('shell.save.presetNameInvalid')
        if (taken.has(ensureJsonExtension(name).toLowerCase())) return t('shell.save.presetNameTaken')
        return null
      },
    })
    if (input === null) return

    const fileName = ensureJsonExtension(input.trim())
    if (!(await managerStore.saveConfig(fileName, scope))) return
    await managerStore.applyConfigFile(fileName, scope)
  }
  const saveAsPreset = () => saveAsPresetTo('data')
  const saveAsProductPreset = () => saveAsPresetTo('product')

  const primary = computed<PrimaryAction>(() => {
    // サーバーが使えないときは、設定の出力だけ
    if (!isServerConnected.value) {
      return {
        ...exportAction.value,
        class: 'btn-primary',
        tip: t('navigation.exportConfigTip'),
        disabled: isExporting.value,
        large: true,
      }
    }

    // 開発版: 読み込み中のファイルの上書き保存が主
    if (isExpressMode.value) {
      if (saveFileName.value) {
        return {
          id: 'overwrite',
          label: t('common.actions.save'),
          run: () => managerStore.overwriteConfig(saveFileName.value, saveScope.value),
          class: 'btn-warning',
          tip: t('navigation.saveFile', {
            name: (saveScope.value === 'product' ? 'Product: ' : '') + saveFileName.value.replace('.json', ''),
          }),
          disabled: !hasChanged.value || isBusy.value,
          large: false,
        }
      }
      return {
        id: 'preset',
        label: t('common.actions.save'),
        run: saveAsPreset,
        class: 'btn-success',
        tip: `${t('shell.save.preset')}: ${t('shell.save.presetTip')}`,
        disabled: isBusy.value,
        large: false,
      }
    }

    // 製品版(プラグインサーバー)
    return {
      id: 'generator',
      label: t('common.actions.save'),
      run: () => managerStore.saveToGenerator(),
      class: 'btn-primary',
      tip: `${t('common.actions.saveForGenerator')}: ${t('common.actions.saveForGeneratorTip')}`,
      disabled: isBusy.value,
      large: false,
    }
  })

  const menu = computed<MenuAction[]>(() => {
    if (!isServerConnected.value) return []

    const entries: MenuAction[] = []
    // プリセットとして保存は、製品版・開発版のどちらでも使える
    entries.push({ id: 'preset', label: t('shell.save.preset'), run: saveAsPreset, icon: FilePlus })
    entries.push({ ...exportAction.value, icon: FileDown })
    // Product プリセットへの保存は開発用なので、必ずメニューの中に入れる
    if (isDev && isExpressMode.value && showProductPresets) {
      entries.push({
        id: 'productPreset',
        label: 'Product プリセットとして保存',
        run: saveAsProductPreset,
        icon: Package,
      })
    }
    // omikujiData.js への保存は開発用なので、必ずメニューの中に入れる
    if (isDev && isExpressMode.value) {
      entries.push({
        id: 'omikujiData',
        label: t('shell.save.omikujiData'),
        run: () => managerStore.overwriteOmikujiData(),
        icon: HardDriveUpload,
      })
    }
    return entries.filter((entry) => entry.id !== primary.value.id)
  })

  return { hasChanged, isBusy, primary, menu }
}
