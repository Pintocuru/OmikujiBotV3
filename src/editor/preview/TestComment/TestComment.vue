<!-- src/editor/preview/TestComment/TestComment.vue -->
<template>
  <div class="card bg-base-200 border border-base-300 w-full">
    <div class="card-body gap-2 p-2">
      <!-- Header -->
      <div
        class="flex items-center justify-between border-b border-base-300 cursor-pointer"
        @click="collapsed = !collapsed"
      >
        <h1 class="text-sm flex items-center gap-2">{{ t('editorPreview.testComment.title') }}</h1>

        <div class="flex items-center gap-1">
          <span class="text-xs opacity-60">
            {{ collapsed ? '▶' : '▼' }}
          </span>
        </div>
      </div>

      <!-- Accordion Body -->
      <template v-if="!collapsed">
        <!-- 想定ユーザー数 -->
        <div class="flex flex-col gap-1">
          <span class="text-xs opacity-60">
            {{ t('editorPreview.testComment.expectedUsers', { max: MOCK_USER_POOL_MAX }) }}
          </span>
          <div class="join w-full">
            <button
              v-for="n in MOCK_USER_POOL_PRESETS"
              :key="n"
              class="btn btn-xs join-item flex-1"
              :class="userCount === n ? 'btn-accent' : ''"
              @click="userCount = n"
            >
              {{ t('editorPreview.testComment.people', { count: n }) }}
            </button>
            <input
              type="number"
              min="1"
              :max="MOCK_USER_POOL_MAX"
              v-model.number="userCount"
              class="input input-xs join-item w-16 text-center"
            />
            <button
              class="btn btn-xs btn-secondary join-item tooltip tooltip-top"
              :data-tip="t('editorPreview.testComment.rebuildPool')"
              @click="rebuildPool"
            >
              {{ t('editorPreview.testComment.rebuild') }}
            </button>
          </div>
          <div class="join w-full">
            <button
              v-for="mode in pickModes"
              :key="mode"
              class="btn btn-xs join-item flex-1"
              :class="pickMode === mode ? 'btn-accent' : ''"
              @click="pickMode = mode"
            >
              {{ t(`editorPreview.testComment.pickMode.${mode}`) }}
            </button>
          </div>
        </div>

        <!-- 配信テーマ -->
        <div class="flex flex-col gap-1">
          <span class="text-xs opacity-60">{{ t('editorPreview.testComment.theme') }}</span>
          <select v-model="selectedTheme" class="select select-xs w-full">
            <option v-for="key in COMMENT_THEME_KEYS" :key="key" :value="key">
              {{ t(`editorPreview.testComment.themes.${key}`) }}
            </option>
            <option value="custom">{{ t('editorPreview.testComment.customTheme') }}</option>
          </select>
          <textarea
            v-if="selectedTheme === 'custom'"
            v-model="customText"
            rows="4"
            class="textarea textarea-bordered textarea-xs w-full"
            :placeholder="t('editorPreview.testComment.customPlaceholder')"
          />
        </div>

        <!-- Interval -->
        <div class="join">
          <label class="label pr-2">
            <span class="text-xs opacity-60">{{ t('editorPreview.testComment.interval') }}</span>
          </label>

          <input type="number" step="0.1" min="0.1" v-model.number="intervalSec" class="input input-xs" />
        </div>

        <!-- Buttons -->
        <div class="join w-full">
          <button @click="sendComment" class="btn btn-xs btn-neutral join-item flex-1">
            {{ t('editorPreview.testComment.send') }}
          </button>

          <button @click="toggle" class="btn btn-xs join-item flex-1" :class="isRunning ? 'btn-ghost' : 'btn-primary'">
            {{ isRunning ? t('common.actions.stop') : t('common.actions.auto') }}
          </button>

          <button @click="burstSend()" class="btn btn-xs btn-warning join-item flex-1">×100</button>
        </div>

        <!-- 直近の送信 -->
        <p class="text-xs opacity-60 truncate" :title="lastCommentDisplay">
          {{ t('editorPreview.testComment.sentCount', { count }) }}
          / {{ lastCommentDisplay }}
        </p>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { ref, computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { storeToRefs } from 'pinia'
  import { COMMENT_THEME_KEYS, MOCK_USER_POOL_MAX, MOCK_USER_POOL_PRESETS } from '@/common/MockUser'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useMockUserPool } from './composables/useMockUserPool'
  import { useCommentTheme } from './composables/useCommentTheme'
  import { useCommentSender } from './composables/useCommentSender'
  import { useAutoRunner } from './composables/useAutoRunner'

  const { t } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const locale = computed(() => data.value.settings.editor.locale)
  const collapsed = ref(false)

  const { userCount, pickMode, pickModes, rebuildPool, pickUser } = useMockUserPool(locale)
  const { selectedTheme, customText, saveTheme, pickComment } = useCommentTheme(locale)

  const intervalSec = ref(2)
  const { count, lastCommentDisplay, sendComment, burstSend } = useCommentSender({
    pickUser,
    pickComment,
    beforeSend: saveTheme,
    onUnavailable: () => stop(),
  })
  const { isRunning, toggle, stop } = useAutoRunner(sendComment, intervalSec)
</script>
