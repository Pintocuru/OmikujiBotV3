// src/common/MockUser/maps/MockUserKrMaps.ts

/**
 * 韓国語配信者っぽい名前（名）
 * 親しみやすく、覚えやすい名前
 */
export const MOCK_GIVEN_NAME_KO_MAP: Record<string, string> = {
  jiWoo: '지우',
  minJun: '민준',
  seoYeon: '서연',
  haJun: '하준',
  jiAn: '지안',
  suJi: '수지',
  iSu: '이수',
  naEun: '나은',
  doYun: '도윤',
  yeJin: '예진',
}

export const MOCK_GIVEN_NAME_KO_LIST = Object.values(MOCK_GIVEN_NAME_KO_MAP)

/**
 * 韓国語配信者っぽい苗字（姓）
 * 一般的で親しみやすい苗字
 */
export const MOCK_FAMILY_NAME_KO_MAP: Record<string, string> = {
  kim: '김',
  lee: '이',
  park: '박',
  choi: '최',
  jung: '정',
  kang: '강',
  jo: '조',
  yoon: '윤',
  jang: '장',
  lim: '임',
}

export const MOCK_FAMILY_NAME_KO_LIST = Object.values(MOCK_FAMILY_NAME_KO_MAP)
