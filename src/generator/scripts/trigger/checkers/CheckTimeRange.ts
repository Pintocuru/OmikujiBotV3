// src/generator/scripts/trigger/checkers/CheckTimeRange.ts

/**
 * 時間範囲チェック
 * 開始と終了が同じ時刻のときは「終日」とみなす (そうしないと、永久に満たさない設定になるため)
 */
export function checkTimeRange(startHour: number, endHour: number): boolean {
  if (startHour === endHour) return true

  const now = new Date()
  const currentHour = now.getHours()

  if (startHour <= endHour) {
    return currentHour >= startHour && currentHour < endHour
  } else {
    // 日をまたぐ場合（例: 23-7時）
    return currentHour >= startHour || currentHour < endHour
  }
}
