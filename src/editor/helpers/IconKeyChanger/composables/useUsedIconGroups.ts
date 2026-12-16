// src/editor/helpers/IconKeyChanger/composables/useUsedIconGroups.ts
import { computed, type Ref } from 'vue'
import { useCharacterLookup } from '@/editor/helpers/useCharacterLookup'
import { parseCompositeKey, toCompositeKey } from '../compositeKey'
import { getSelectableIconKeys } from '../selectableIcons'

export type UsedIcon = { iconKey: string; count: number; invalid: boolean }
export type UsedIconGroup = { characterKey: string; icons: UsedIcon[] }
export type UsedIconPair = UsedIcon & { characterKey: string }

/**
 * 使用中のアイコンをキャラクターごとにまとめる(不正なものを先頭に)
 */
export function useUsedIconGroups(
  iconKeyUsageCount: Ref<Record<string, number>>,
  invalidIconKeyPairs: Ref<{ characterKey: string; iconKey: string }[]>
) {
  const { getCharacter } = useCharacterLookup()

  const usedIconGroups = computed<UsedIconGroup[]>(() => {
    const invalidSet = new Set(invalidIconKeyPairs.value.map((p) => toCompositeKey(p.characterKey, p.iconKey)))
    const groups = new Map<string, UsedIcon[]>()

    Object.entries(iconKeyUsageCount.value).forEach(([compositeKey, count]) => {
      const { characterKey, iconKey } = parseCompositeKey(compositeKey)
      const list = groups.get(characterKey) ?? []
      list.push({ iconKey, count, invalid: invalidSet.has(compositeKey) })
      groups.set(characterKey, list)
    })

    return Array.from(groups, ([characterKey, icons]) => ({
      characterKey,
      icons: [...icons.filter((v) => v.invalid), ...icons.filter((v) => !v.invalid)],
    })).sort((a, b) => Number(b.icons.some((v) => v.invalid)) - Number(a.icons.some((v) => v.invalid)))
  })

  // 使用中のアイコンの種類数(ボタンのバッジ用)
  const usedIconCount = computed(() => usedIconGroups.value.reduce((n, group) => n + group.icons.length, 0))

  /**
   * 付け替えの対象にできるアイコン(不正なものを先頭に)
   * 不正でなければ、現在のキー以外に付け替え先(画像付きの表情)があるものだけ
   * (画像付きの表情がないキャラは、画像なしが通常の状態なので対象外)
   */
  const changeableIconPairs = computed<UsedIconPair[]>(() => {
    const pairs = usedIconGroups.value.flatMap((group) =>
      group.icons.map((icon) => ({ characterKey: group.characterKey, ...icon }))
    )
    const changeable = pairs.filter(
      (pair) =>
        pair.invalid ||
        getSelectableIconKeys(getCharacter(pair.characterKey)).some((choice) => choice.key !== pair.iconKey)
    )
    return [...changeable.filter((v) => v.invalid), ...changeable.filter((v) => !v.invalid)]
  })

  return { usedIconGroups, usedIconCount, changeableIconPairs }
}
