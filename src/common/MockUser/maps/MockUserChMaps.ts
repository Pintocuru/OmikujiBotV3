// src/common/MockUser/maps/MockUserChMaps.ts

/**
 * 中文配信者っぽい名前（名）
 * 親しみやすく、覚えやすい名前
 */
export const MOCK_GIVEN_NAME_ZH_MAP: Record<string, string> = {
  xiaoYu: '小宇',
  aJie: '阿杰',
  xiaoMing: '小明',
  xiaoMei: '小美',
  xiaoAi: '小愛',
  leLe: '樂樂',
  keKe: '可可',
  tangTang: '糖糖',
  yuanQi: '元氣',
  douDou: '豆豆',
}

export const MOCK_GIVEN_NAME_ZH_LIST = Object.values(MOCK_GIVEN_NAME_ZH_MAP)

/**
 * 中文配信者っぽい苗字（姓）
 * 一般的で親しみやすい苗字
 */
export const MOCK_FAMILY_NAME_ZH_MAP: Record<string, string> = {
  wang: '王',
  li: '李',
  zhang: '張',
  liu: '劉',
  chen: '陳',
  yang: '楊',
  huang: '黃',
  zhao: '趙',
  wu: '吳',
  zhou: '周',
}

export const MOCK_FAMILY_NAME_ZH_LIST = Object.values(MOCK_FAMILY_NAME_ZH_MAP)
