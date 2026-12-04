// src/generator/stores/UserStats/grantUserAwards.ts
import { userStatsApi } from '@/manager/services/userStatsApi'

/**
 * Generator から称号・アプリ付与バッジを送る薄い入口。
 * サーバーがない環境でも表示・処理を止めない。
 */
export async function grantUserAwards(
  userId: string,
  award: { title?: string; badges?: Array<{ url: string; label: string }> }
): Promise<void> {
  if (award.title === undefined && !award.badges?.length) return
  try {
    await userStatsApi.grantUserAwards([{ userId, ...award }])
  } catch {
    // サーバー未接続・通信失敗は無視する。Generator の表示を優先する。
  }
}
