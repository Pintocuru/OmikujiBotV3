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
    labelKey="uiSettings.userComment.tagKeys.label"
    descriptionKey="uiSettings.userComment.tagKeys.description"
    :showReset="true"
    @reset="resetField('tagKeys')"
  >
    <div class="flex flex-wrap gap-2">
      <input
        v-for="index in USER_COMMENT_TAG_KEY_LIMIT"
        :key="index"
        type="text"
        class="input input-bordered w-36"
        :placeholder="t(`uiSettings.userComment.tagKeys.placeholder${index}`)"
        :value="userComment.tagKeys[index - 1] ?? ''"
        @input="(e) => updateTagKey(index - 1, (e.target as HTMLInputElement).value)"
      />
    </div>
  </SettingItem>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import {
    USER_COMMENT_TAG_KEY_LIMIT,
    UserCommentSchema,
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
  const updateTagKey = (index: number, value: string) => {
    const tagKeys = Array.from({ length: USER_COMMENT_TAG_KEY_LIMIT }, (_, i) => userComment.value.tagKeys[i] ?? '')
    tagKeys[index] = value
    update('tagKeys', tagKeys)
  }

  const samples = [
    {
      userName: 'たろう',
      title: '隊長',
      tagValues: ['勇者', '隊長'],
      comment: 'おみくじ',
      reply: 'たろうさんの運勢は【大吉】',
    },
    {
      userName: 'はなこ',
      title: '',
      tagValues: ['魔法使い'],
      comment: 'おみくじ',
      reply: 'はなこさんの運勢は【中吉】',
    },
    {
      userName: 'ゆうた',
      title: '新人',
      tagValues: [],
      comment: '運勢おねがいします',
      reply: 'ゆうたさんの運勢は【吉】',
    },
    {
      userName: 'たろう',
      title: '隊長',
      tagValues: ['勇者', '隊長'],
      comment: 'もう一回',
      reply: 'たろうさんの運勢は【凶】',
    },
  ]
  const previewEntries = computed(() => {
    const isAllComments = currentDefinition.value?.source === 'allComments'
    const tagCount = userComment.value.tagKeys.filter((key) => key.trim()).length
    const entries = samples.map((s, i) => ({
      id: `preview-${i}`,
      name: resolveCommentName(s),
      profileImage: '',
      title: isAllComments ? '' : resolveCommentTitle(s.title),
      tags: s.tagValues.slice(0, tagCount),
      comment: s.comment,
      reply: isAllComments ? '' : s.reply,
    }))
    return isAllComments ? entries.reverse() : entries
  })
</script>
