<!-- src/manager/components/ApiModeBadge.vue -->
<template>
  <button
    v-if="isDev"
    type="button"
    class="badge transition-colors cursor-pointer hover:opacity-80"
    :class="managerStore.isExpressMode ? 'badge-warning' : 'badge-info'"
    :title="t('manager.messages.apiModeTip')"
    @click="toggleApiMode"
  >
    {{ managerStore.isExpressMode ? 'Express' : 'Plugin' }}
  </button>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { notify } from '@/common/Notice/notify'
  import { isDev } from '@/common/AppEnv'
  import { useManagerStore } from '@/manager/stores/useManagerStore'

  const emit = defineEmits<{ changed: [] }>()

  const { t } = useI18n()
  const managerStore = useManagerStore()

  const toggleApiMode = async () => {
    const ok = await managerStore.toggleExpressMode()
    if (ok) {
      emit('changed')
    } else {
      notify.error(t('manager.messages.pluginServerStoppedTitle'), {
        text: t('manager.messages.pluginServerStoppedText'),
      })
    }
  }
</script>
