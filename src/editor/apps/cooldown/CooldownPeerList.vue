<!-- src/editor/apps/cooldown/CooldownPeerList.vue -->
<!-- 止める / 止められる相手の件数。開くと名前(とクールダウン)が並び、押すとそのおみくじへ移動する -->
<template>
  <span v-if="peers.length > 0" class="badge badge-warning">{{ peers.length }}</span>
  <span v-else class="badge badge-ghost">0</span>
</template>

<script setup lang="ts">
  import type { CooldownPeer } from './composables/useCooldownOverview'

  defineProps<{ peers: CooldownPeer[] }>()
</script>
