// src/editor/apps/JsonMerge/composables/useJsonMergeSources.ts
import { computed, onMounted, ref } from 'vue'
import type { PresetScope } from '@server/api/actions'
import type { OmikujiDataType } from '@/types/OmikujiData'
import type { SourceLoader } from '@/common/JsonMerge'
import {
  listSourceCandidates,
  resolveSource,
  searchScopesOf,
  type FilesByScope,
  type SourceCandidate,
} from '@/common/JsonMerge'
import { useManagerStore } from '@/manager/stores/useManagerStore'
import { configApi } from '@/manager/services/configApi'
import { ensureJsonExtension } from '@/manager/services/apiServiceUtils'

/** マージ元ファイルがビルドでどう扱われるか */
export type SourceStatus =
  | { kind: 'unset' } // ファイル未選択
  | { kind: 'unknown' } // 一覧を取得できていないので判定しない
  | { kind: 'missing' } // 一覧にない (ビルドで失敗する)
  | { kind: 'self' } // メイン自身 (ビルドで再帰し続ける)
  | { kind: 'ok'; scope: PresetScope }

/**
 * マージ元ファイルの選択肢と、ビルドと同じ規則での解決 (Product のメインは Product → 本家)
 */
export function useJsonMergeSources() {
  const manager = useManagerStore()

  const mainScope = computed<PresetScope>(() => manager.saveScope)
  const searchScopes = computed(() => searchScopesOf(mainScope.value))
  // 開いているメイン自身 (未保存なら null)
  const main = computed(() =>
    manager.saveFileName ? { scope: mainScope.value, name: ensureJsonExtension(manager.saveFileName) } : null
  )

  const filesByScope = ref<FilesByScope>({ data: [], product: [] })
  const isLoaded = ref(false)
  const hasError = ref(false)

  /** 置き場ごとのファイル一覧を取り直す */
  const refresh = async () => {
    hasError.value = false
    const next: FilesByScope = { data: [], product: [] }
    for (const scope of searchScopes.value) {
      try {
        next[scope] = (await configApi.getFileList(scope)).map((file) => file.name)
      } catch (error) {
        console.warn(`[JsonMerge] ${scope} のファイル一覧を取得できません:`, error)
        hasError.value = true
      }
    }
    filesByScope.value = next
    isLoaded.value = true
  }

  onMounted(refresh)

  const candidates = computed<SourceCandidate[]>(() =>
    listSourceCandidates(searchScopes.value, filesByScope.value, main.value)
  )

  const resolve = (sourceFile: string) => resolveSource(sourceFile, searchScopes.value, filesByScope.value)

  const statusOf = (sourceFile: string): SourceStatus => {
    if (!sourceFile) return { kind: 'unset' }
    if (!isLoaded.value || hasError.value) return { kind: 'unknown' }
    const resolved = resolve(sourceFile)
    if (!resolved) return { kind: 'missing' }
    if (main.value && resolved.scope === main.value.scope && resolved.name === main.value.name) return { kind: 'self' }
    return { kind: 'ok', scope: resolved.scope }
  }

  /** プレビュー用のソース読み込み (1回の実行の間は同じファイルを読み直さない) */
  const createLoader = (): SourceLoader => {
    const cache = new Map<string, Promise<OmikujiDataType>>()
    const loader: SourceLoader = (sourceFile) => {
      const resolved = resolve(sourceFile)
      if (!resolved) return Promise.reject(new Error(`JSON not found for template: ${sourceFile}`))
      if (main.value && resolved.scope === main.value.scope && resolved.name === main.value.name) {
        return Promise.reject(new Error(`Source file is the main file itself: ${sourceFile}`))
      }
      const cacheKey = `${resolved.scope}:${resolved.name}`
      if (!cache.has(cacheKey)) cache.set(cacheKey, configApi.loadConfig(resolved.name, resolved.scope))
      return cache.get(cacheKey)!
    }
    // 循環参照の検出用: 書き方が違っても (ファイル名だけ・フォルダつき)、同じファイルなら同じ値にする
    loader.identify = (sourceFile) => {
      const resolved = resolve(sourceFile)
      return resolved ? `${resolved.scope}:${resolved.name}` : sourceFile
    }
    return loader
  }

  return { searchScopes, candidates, isLoaded, hasError, refresh, resolve, statusOf, createLoader }
}

export type JsonMergeSources = ReturnType<typeof useJsonMergeSources>
