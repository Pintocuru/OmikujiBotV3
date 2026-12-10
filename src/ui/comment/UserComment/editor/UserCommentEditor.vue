<!-- src/ui/comment/UserComment/editor/UserCommentEditor.vue -->
<template>
  <HudPreview>
    <UserCommentSelector
      :settings="userComment"
      :entries="previewEntries"
      :fontFamily="data.ui.fontFamily"
      editorPreview
    />
  </HudPreview>
  <DisplayStyleSelector
    :modelValue="userComment.component"
    :options="componentOptions"
    @update:modelValue="(val) => update('component', val)"
  />
  <SettingItem
    labelKey="uiSettings.userComment.nameMode.label"
    descriptionKey="uiSettings.userComment.nameMode.description"
  >
    <div class="flex flex-wrap gap-2">
      <div
        v-for="mode in userCommentNameModes"
        :key="mode"
        class="badge badge-lg cursor-pointer whitespace-nowrap"
        :class="userComment.nameMode === mode ? 'badge-primary' : 'badge-outline'"
        @click="update('nameMode', mode)"
      >
        {{ t(`uiSettings.userComment.nameMode.options.${mode}`) }}
      </div>
    </div>
  </SettingItem>
  <SettingItem
    labelKey="uiSettings.userComment.maxItems.label"
    descriptionKey="uiSettings.userComment.maxItems.description"
    :showReset="true"
    @reset="resetField('maxItems')"
  >
    <input
      type="number"
      min="1"
      :max="USER_COMMENT_MAX_ITEMS"
      class="input input-bordered w-24"
      :value="userComment.maxItems"
      @input="(e) => update('maxItems', Number((e.target as HTMLInputElement).value))"
    />
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import {
    USER_COMMENT_MAX_ITEMS,
    UserCommentSchema,
    userCommentNameModes,
    type UserCommentType,
  } from '@/types/ui/comment/UserCommentSchema'
  import HudPreview from '@/editor/parts/HudPreview.vue'
  import SettingItem from '@/editor/parts/SettingItem.vue'
  import DisplayStyleSelector from '@/ui/common/DisplayStyleSelector.vue'
  import UserCommentSelector from '@/ui/comment/UserComment/UserCommentSelector.vue'
  import { getUserCommentComponent, getUserCommentComponentSets } from '@/ui/comment/UserComment/UserCommentRegistry'
  import { resolveCommentName, resolveCommentTitle } from '@/ui/comment/UserComment/scripts/userCommentName'

  const { t } = useI18n()
  const omikujiStore = useOmikujiStore()
  const { data } = storeToRefs(omikujiStore)
  const { updateItemSettings } = omikujiStore
  const userComment = computed(() => UserCommentSchema.parse(data.value.ui.settings.userComment ?? {}))
  const currentDefinition = computed(() => getUserCommentComponent(userComment.value.component))
  const componentOptions = computed(() => {
    const options: Record<string, { label: string; invalid?: boolean }> = {}
    const currentId = userComment.value.component
    if (!currentDefinition.value)
      options[currentId] = { label: t('uiSettings.common.unregistered', { id: currentId }), invalid: true }
    for (const set of Object.values(getUserCommentComponentSets())) {
      for (const [id, definition] of Object.entries(set)) options[id] = { label: t(definition.labelKey) }
    }
    return options
  })
  const update = <K extends keyof UserCommentType>(field: K, value: UserCommentType[K]) =>
    updateItemSettings('userComment', { [field]: value })
  const resetField = (field: keyof UserCommentType) => update(field, UserCommentSchema.parse({})[field])

  const samples = [
    { userName: 'たろう', userId: 'sample-1', title: '隊長', comment: 'おみくじ', reply: 'たろうさんの運勢は【大吉】' },
    { userName: 'はなこ', userId: 'sample-2', title: '', comment: 'おみくじ', reply: 'はなこさんの運勢は【中吉】' },
    {
      userName: 'ゆうた',
      userId: 'sample-3',
      title: '新人',
      comment: '運勢おねがいします',
      reply: 'ゆうたさんの運勢は【吉】',
    },
    { userName: 'たろう', userId: 'sample-1', title: '隊長', comment: 'もう一回', reply: 'たろうさんの運勢は【凶】' },
  ]
  const previewEntries = computed(() =>
    samples
      .map((s, i) => ({
        id: `preview-${i}`,
        name: resolveCommentName(s, userComment.value.nameMode),
        title: resolveCommentTitle(s.title),
        comment: s.comment,
        reply: s.reply,
      }))
      .slice(-userComment.value.maxItems)
  )
</script>
