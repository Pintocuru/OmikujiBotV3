// src/editor/preview/TestComment/composables/useMockUserPool.ts
import { ref, shallowRef, watch, type Ref } from 'vue'
import { createMockUserPool, MOCK_USER_PICK_MODE_LABELS, type MockUserPickMode } from '@/common/MockUser'
import { LocaleType } from '@/types/OmikujiData'

export function useMockUserPool(locale: Ref<LocaleType>) {
  const userCount = ref(50)
  const pickMode = ref<MockUserPickMode>('regular')
  const pickModes = Object.keys(MOCK_USER_PICK_MODE_LABELS) as MockUserPickMode[]
  const pool = shallowRef(createMockUserPool(userCount.value, locale.value))

  function rebuildPool() {
    pool.value = createMockUserPool(userCount.value, locale.value)
  }
  watch([userCount, locale], rebuildPool)

  const pickUser = () => pool.value.pick(pickMode.value)

  return { userCount, pickMode, pickModes, rebuildPool, pickUser }
}
