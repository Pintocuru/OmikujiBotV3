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
          <!-- UsersConsole と同じ「1234コメ(+5)」: 総数 (+この配信での増分。0 ならかっこなし) -->
          <td class="text-right font-mono">{{ usersMessages.table.commentCount(user.tc, user.no) }}</td>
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
  // コメント数の表示文言は UsersConsole と同じもの (UsersConsole 側は変更せず、そのまま使う)
  import { usersMessages } from '@/console/control/UsersConsole/maps/UsersMessageMap'
  import { displayName } from '../scripts/summarizeActivity'

  defineProps<{ users: StreamActivityUserType[] }>()
</script>
