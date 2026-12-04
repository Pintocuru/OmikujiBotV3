<!-- src/console/log/StreamActivity/components/StreamActivityTable.vue -->
<!-- 1枠のユーザー一覧: アイコン + 名前 / コメント数 / ギフト金額 -->
<template>
  <p v-if="users.length === 0" class="py-8 text-center opacity-60">まだ記録がありません</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-zebra table-sm">
      <thead>
        <tr>
          <th>ユーザー</th>
          <th class="text-right">コメント数</th>
          <th class="text-right">ギフト金額</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.userId">
          <td>
            <div class="flex items-center gap-2">
              <UserIcon :src="user.profileImage" :userName="displayName(user)" />
              <span>{{ displayName(user) }}</span>
            </div>
          </td>
          <!-- 列見出しで意味が分かるため、値には単位や絵文字を付けない -->
          <td class="text-right font-mono">{{ formatCommentCount(user.tc, user.no) }}</td>
          <td class="text-right font-mono">{{ formatNumber(user.giftPrice) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import type { StreamActivityUserType } from '@/types/api'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import { displayName } from '../scripts/summarizeActivity'

  defineProps<{ users: StreamActivityUserType[] }>()

  // 総コメント数 (+この配信での増分)。増分が 0 の場合は括弧を省略する
  const formatCommentCount = (total: number, stream: number): string =>
    `${formatNumber(total)}${stream > 0 ? `(+${formatNumber(stream)})` : ''}`
</script>
