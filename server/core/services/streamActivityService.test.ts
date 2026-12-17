// server/core/services/streamActivityService.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { createStreamId } from '@/common/StreamId'
import {
  StreamActivityTracker,
  type StreamActivity,
  type StreamActivityFile,
  type StreamActivityStore,
} from './streamActivityTracker'
import { toStreamMeta } from './streamActivityService'

/** メモリ上の保存先 (枠 ID → 活動マップ) */
class MemoryStore implements StreamActivityStore {
  files = new Map<string, Map<string, StreamActivity>>()
  saved: string[] = [] // 保存した枠 ID (保存した順)

  async loadLatest(): Promise<StreamActivityFile | null> {
    const id = [...this.files.keys()].sort().at(-1)
    return id ? { streamId: id, users: new Map(this.files.get(id)) } : null
  }
  async save(file: StreamActivityFile): Promise<void> {
    this.files.set(file.streamId, new Map(file.users))
    this.saved.push(file.streamId)
  }
}

const T1 = new Date(2026, 11, 3, 12, 0).getTime()
const T2 = new Date(2026, 11, 3, 18, 30).getTime()
const T3 = new Date(2026, 11, 4, 9, 15).getTime()
const ID1 = createStreamId(new Date(T1))
const ID2 = createStreamId(new Date(T2))
const ID3 = createStreamId(new Date(T3))

const comment = (userId: string, tc: number, no: number, giftPrice: number | null = null): OmikenCommentType =>
  ({
    userId,
    userName: userId,
    profileImage: '',
    timestamp: 0,
    giftPrice,
    meta: { tc, no, lc: 0 },
  }) as OmikenCommentType

const activityOf = (tracker: StreamActivityTracker, userId: string) => tracker.getActivity().get(userId)

describe('StreamActivityTracker', () => {
  let store: MemoryStore
  let tracker: StreamActivityTracker

  beforeEach(() => {
    store = new MemoryStore()
    tracker = new StreamActivityTracker(store, 3000, () => new Date(2026, 11, 3, 12, 0))
  })
  afterEach(() => vi.useRealTimers())

  describe('コメントの記録', () => {
    it('tc / no は meta の最新値に更新され、giftPrice は加算される (null は 0)', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 10, 1, 300))
      tracker.recordComment(comment('u1', 11, 2, null))
      tracker.recordComment(comment('u1', 12, 3, 200))
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 12, no: 3, giftPrice: 500 })
    })

    it('meta に回数がなければ、枠内で自前カウントする', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 0, 0, 100))
      tracker.recordComment(comment('u1', 0, 0, 50))
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 2, no: 2, giftPrice: 150 })
    })

    it('meta の絶対値が前回値 +1 より小さいときは、今回のコメントを数える', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 10, 10))
      tracker.recordComment(comment('u1', 10, 10))
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 11, no: 11 })
    })

    it('復元した枠に meta なしの保留コメントが合流しても、二重計上しない', async () => {
      store.files.set(ID1, new Map([['u1', { userName: 'u1', profileImage: '', tc: 20, no: 10, giftPrice: 0 }]]))
      tracker.recordComment(comment('u1', 0, 0))
      tracker.recordComment(comment('u1', 0, 0))
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 22, no: 12 })
    })

    it('復元した枠に meta の絶対値を持つ保留コメントが合流しても、二重計上しない', async () => {
      store.files.set(ID1, new Map([['u1', { userName: 'u1', profileImage: '', tc: 20, no: 10, giftPrice: 0 }]]))
      tracker.recordComment(comment('u1', 21, 11))
      tracker.recordComment(comment('u1', 22, 12))
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 22, no: 12 })
    })

    it('__proto__ の userId は記録しない', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('__proto__', 1, 1))
      expect(tracker.getActivity().size).toBe(0)
    })
  })

  describe('枠の切り替え', () => {
    it('false→true で枠が切り替わり、前枠の値は保存され、次枠に混ざらない', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))
      await tracker.handleMeta({ serviceId: 'a', isLive: false })
      expect(store.files.get(ID1)?.get('u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 }) // 次の開始までは保持する

      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T2 })
      expect(tracker.getActivity().size).toBe(0)
      tracker.recordComment(comment('u1', 6, 1, 50))
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 6, no: 1, giftPrice: 50 })
      expect(store.files.get(ID1)?.get('u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 }) // 前枠は変わらない
    })

    it('最初の観測は遷移とみなさない (枠を閉じる保存も、前の値の破棄もしない)', async () => {
      tracker.recordComment(comment('u1', 3, 1, 10))
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(store.saved).toEqual([])
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 3, no: 1, giftPrice: 10 })
    })

    it('同じ (serviceId, startTime) の再送では、二重にローテーションしない', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      await tracker.handleMeta({ serviceId: 'a', isLive: true }) // startTime なしの再送も同じ
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
      expect(store.saved).toEqual([])
    })

    it('同じサービスで startTime が変わったら、false を挟んだものとして新しい枠を始める', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T2 })
      expect(store.files.get(ID1)?.get('u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
      expect(tracker.getActivity().size).toBe(0)
    })

    it('一時的に false になって同じ配信 (同じ startTime) に戻っても、活動値は消えない', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))
      await tracker.handleMeta({ serviceId: 'a', isLive: false })
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
      tracker.recordComment(comment('u1', 6, 2, 20))
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 6, no: 2, giftPrice: 120 })
    })

    it('一部の項目だけの meta でも、配信状態を失わない', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))
      await tracker.handleMeta({ serviceId: 'a' }) // 視聴者数だけ届いたようなケース
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
      expect(store.saved).toEqual([])
    })
  })

  describe('複数サービスの同時配信', () => {
    it('2つ目のサービスの開始は現枠に合流し、全サービスの終了で確定保存される', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))

      await tracker.handleMeta({ serviceId: 'b', isLive: false }) // 最初の観測 (非 live)
      await tracker.handleMeta({ serviceId: 'b', isLive: true, startTime: T2 }) // false→true: 他に live がいるので合流
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
      tracker.recordComment(comment('u2', 1, 1, 30))
      expect(store.saved).toEqual([])

      await tracker.handleMeta({ serviceId: 'a', isLive: false }) // b がまだ live なので、保存しない
      expect(store.saved).toEqual([])
      expect(tracker.getActivity().size).toBe(2)

      await tracker.handleMeta({ serviceId: 'b', isLive: false }) // 全サービスが非 live → 確定保存
      expect(store.saved).toEqual([ID1])
      expect(store.files.get(ID1)?.size).toBe(2)
    })

    it('最初の観測が live のサービスが複数あっても、合流する', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))
      await tracker.handleMeta({ serviceId: 'b', isLive: true, startTime: T2 }) // 別サービスの最初の観測 (他に live あり)
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
    })
  })

  describe('保存と復元', () => {
    it('保存した活動データを読み戻して復元でき、復元後も giftPrice の加算が続く', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 5, 1, 100))
      await tracker.flush()
      expect(store.files.get(ID1)?.get('u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })

      // 再起動 (新しいインスタンス) → 同じ配信の meta
      const restarted = new StreamActivityTracker(store, 3000)
      await restarted.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(activityOf(restarted, 'u1')).toMatchObject({ tc: 5, no: 1, giftPrice: 100 })
      restarted.recordComment(comment('u1', 6, 2, 50))
      expect(activityOf(restarted, 'u1')).toMatchObject({ tc: 6, no: 2, giftPrice: 150 })
    })

    it('配信中の保存は間引かれ、決めた間隔のあとに書かれる', async () => {
      vi.useFakeTimers()
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 1, 1, 10))
      tracker.recordComment(comment('u1', 2, 2, 10))
      expect(store.saved).toEqual([])

      await vi.advanceTimersByTimeAsync(3000)
      await tracker.flush()
      expect(store.saved).toEqual([ID1]) // 2件の更新で、保存は1回
      expect(store.files.get(ID1)?.get('u1')).toMatchObject({ tc: 2, no: 2, giftPrice: 20 })
    })

    it('保存に失敗しても処理は止まらず、次の保存でやり直す', async () => {
      const error = vi.spyOn(console, 'error').mockImplementation(() => undefined)
      const save = vi.spyOn(store, 'save').mockRejectedValueOnce(new Error('disk full'))
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment(comment('u1', 1, 1, 10))
      await tracker.flush()
      expect(store.files.size).toBe(0)
      await tracker.flush()
      expect(store.files.get(ID1)?.get('u1')).toMatchObject({ tc: 1, no: 1, giftPrice: 10 })
      save.mockRestore()
      error.mockRestore()
    })
  })

  describe('起動直後 (最初の meta の前) のコメント', () => {
    const saved = (): Map<string, StreamActivity> =>
      new Map([['u1', { userName: '', profileImage: '', tc: 5, no: 1, giftPrice: 100 }]])

    it('最初の観測が live で、枠 ID が一致: 保存済みの枠を復元し、pending を合流させる', async () => {
      store.files.set(ID1, saved())
      tracker.recordComment(comment('u1', 6, 2, 50))
      tracker.recordComment(comment('u2', 1, 1, 0))
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 6, no: 2, giftPrice: 50 }) // meta の前も、更新は積まれる

      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 6, no: 2, giftPrice: 150 }) // tc / no は新しい値、giftPrice は加算
      expect(activityOf(tracker, 'u2')).toMatchObject({ tc: 1, no: 1, giftPrice: 0 })
    })

    it('最初の観測が live で、枠 ID が不一致: 新枠として pending だけが初期内容になる', async () => {
      store.files.set(ID1, saved())
      tracker.recordComment(comment('u1', 6, 2, 50))

      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T2 })
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 6, no: 2, giftPrice: 50 }) // 前の枠の 100 は混ざらない
      await tracker.flush()
      expect(store.files.get(ID2)?.get('u1')).toMatchObject({ tc: 6, no: 2, giftPrice: 50 })
      expect(store.files.get(ID1)).toEqual(saved()) // 前の枠は変わらない
    })

    it('最初の観測が非 live: 直近に保存された枠を復元し、pending を合流させる', async () => {
      store.files.set(ID1, saved())
      store.files.set(ID3, new Map([['u9', { userName: '', profileImage: '', tc: 9, no: 9, giftPrice: 900 }]])) // 直近はこちら
      tracker.recordComment(comment('u9', 10, 10, 100))

      await tracker.handleMeta({ serviceId: 'a', isLive: false })
      expect(activityOf(tracker, 'u9')).toMatchObject({ tc: 10, no: 10, giftPrice: 1000 })
      expect(activityOf(tracker, 'u1')).toBeUndefined()
    })

    it('復元を待つあいだに届いたコメントも、取りこぼさず合流する', async () => {
      store.files.set(ID1, saved())
      const load = store.loadLatest.bind(store)
      vi.spyOn(store, 'loadLatest').mockImplementation(async () => {
        tracker.recordComment(comment('u1', 7, 3, 25)) // 読み込み中に届いたコメント
        return load()
      })
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 7, no: 3, giftPrice: 125 })
    })
  })

  describe('GameLog の振り分け用 (配信中の枠 ID)', () => {
    it('meta が来る前と、枠が決まっても配信中でなければ null', async () => {
      expect(tracker.getLiveStreamId()).toBeNull()
      await tracker.handleMeta({ serviceId: 'a', isLive: false })
      expect(tracker.getLiveStreamId()).toBeNull()
    })

    it('配信中は枠の ID、配信が終わったら (枠は保持されるが) null', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(tracker.getLiveStreamId()).toBe(ID1)

      await tracker.handleMeta({ serviceId: 'a', isLive: false })
      expect(tracker.getCurrentStreamId()).toBe(ID1)
      expect(tracker.getLiveStreamId()).toBeNull()
    })

    it('複数サービスの同時配信は、全部終わるまで配信中', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      await tracker.handleMeta({ serviceId: 'b', isLive: true, startTime: T2 })
      await tracker.handleMeta({ serviceId: 'a', isLive: false })
      expect(tracker.getLiveStreamId()).toBe(ID1)
      await tracker.handleMeta({ serviceId: 'b', isLive: false })
      expect(tracker.getLiveStreamId()).toBeNull()
    })

    it('開発サーバーの単一枠は、配信中ではない', () => {
      tracker.startSingleFrame()
      expect(tracker.getLiveStreamId()).toBeNull()
    })

    it('settled は、処理中の meta (復元) が終わるまで待つ', async () => {
      let release: () => void = () => undefined
      vi.spyOn(store, 'loadLatest').mockImplementation(() => new Promise((resolve) => (release = () => resolve(null))))
      void tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })

      let done = false
      const waiting = tracker.settled().then(() => (done = true))
      await Promise.resolve()
      expect(done).toBe(false)
      expect(tracker.getLiveStreamId()).toBeNull()

      release()
      await waiting
      expect(tracker.getLiveStreamId()).toBe(ID1)
    })
  })

  describe('開発サーバー (meta が来ない)', () => {
    it('単一枠にすぐ確定し、meta 前のコメントも枠に入る', () => {
      tracker.recordComment(comment('u1', 1, 1, 10))
      tracker.startSingleFrame()
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 1, no: 1, giftPrice: 10 })
      tracker.recordComment(comment('u1', 2, 2, 5))
      expect(activityOf(tracker, 'u1')).toMatchObject({ tc: 2, no: 2, giftPrice: 15 })
    })

    it('名前は最新の値、アイコンは最新の http(s) の URL を保持する', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      const withProfile = (userName: string, profileImage: string, tc: number) => ({
        ...comment('u1', tc, 1),
        userName,
        profileImage,
      })
      tracker.recordComment(withProfile('たろう', 'https://example.com/a.png', 1))
      expect(activityOf(tracker, 'u1')).toMatchObject({ userName: 'たろう', profileImage: 'https://example.com/a.png' })

      tracker.recordComment(withProfile('たろう改', 'http://example.com/b.png', 2))
      expect(activityOf(tracker, 'u1')).toMatchObject({
        userName: 'たろう改',
        profileImage: 'http://example.com/b.png',
      })

      // http(s) 以外 (base64 など) と空は保存せず、直前のアイコンを残す
      tracker.recordComment(withProfile('たろう改', 'data:image/png;base64,AAAA', 3))
      expect(activityOf(tracker, 'u1')?.profileImage).toBe('http://example.com/b.png')
      tracker.recordComment(withProfile('たろう改', '', 4))
      expect(activityOf(tracker, 'u1')?.profileImage).toBe('http://example.com/b.png')
    })

    it('http(s) 以外のアイコンしかなければ、空のまま (保存しない)', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment({ ...comment('u1', 1, 1), profileImage: 'data:image/png;base64,AAAA' })
      expect(activityOf(tracker, 'u1')?.profileImage).toBe('')
    })

    it('最初の meta の前に届いたコメントの名前・アイコンも、枠に合流する', async () => {
      tracker.recordComment({ ...comment('u1', 1, 1), userName: 'まえ', profileImage: 'https://example.com/a.png' })
      tracker.recordComment({ ...comment('u1', 2, 2), userName: 'あと', profileImage: '' })
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(activityOf(tracker, 'u1')).toMatchObject({
        userName: 'あと',
        profileImage: 'https://example.com/a.png',
        tc: 2,
        no: 2,
      })
    })

    it('保存するときも、名前・アイコンが入る', async () => {
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      tracker.recordComment({ ...comment('u1', 1, 1), userName: 'たろう', profileImage: 'https://example.com/a.png' })
      await tracker.flush()
      expect(store.files.get(ID1)?.get('u1')).toEqual({
        userName: 'たろう',
        profileImage: 'https://example.com/a.png',
        tc: 1,
        no: 1,
        giftPrice: 0,
      })
    })

    it('ダミーユーザーには名前・アイコンも入れられる (http(s) 以外のアイコンは入れない)', () => {
      tracker.startSingleFrame()
      tracker.seedActivity([
        { userId: 'm1', userName: 'ダミー', profileImage: 'https://example.com/m.png', tc: 1, no: 1, giftPrice: 0 },
        { userId: 'm2', userName: 'ダミー2', profileImage: 'data:image/png;base64,AAAA', tc: 1, no: 1, giftPrice: 0 },
        { userId: 'm3', tc: 1, no: 1, giftPrice: 0 },
      ])
      expect(activityOf(tracker, 'm1')).toMatchObject({ userName: 'ダミー', profileImage: 'https://example.com/m.png' })
      expect(activityOf(tracker, 'm2')).toMatchObject({ userName: 'ダミー2', profileImage: '' })
      expect(activityOf(tracker, 'm3')).toMatchObject({ userName: '', profileImage: '' })
    })

    it('現在の枠の ID を返す (枠が決まる前は null)', async () => {
      expect(tracker.getCurrentStreamId()).toBeNull()
      await tracker.handleMeta({ serviceId: 'a', isLive: true, startTime: T1 })
      expect(tracker.getCurrentStreamId()).toBe(ID1)
    })

    it('ダミーユーザーの活動値を入れられる (保存はしない)', async () => {
      tracker.startSingleFrame()
      tracker.seedActivity([{ userId: 'm1', tc: 100, no: 4, giftPrice: 5000 }])
      expect(activityOf(tracker, 'm1')).toMatchObject({ tc: 100, no: 4, giftPrice: 5000 })
      await tracker.flush()
      expect(store.saved).toEqual([])
    })
  })
})

describe('toStreamMeta', () => {
  it('わんコメの meta の形 ({ service: { id }, data }) を読む', () => {
    expect(
      toStreamMeta({ type: 'youtube', service: { id: 'abc' }, data: { isLive: true, startTime: 1_700_000_000_000 } })
    ).toEqual({
      serviceId: 'abc',
      isLive: true,
      startTime: 1_700_000_000_000,
    })
  })

  it('startTime が秒で届いたら ms にそろえる', () => {
    expect(toStreamMeta({ service: { id: 1 }, data: { startTime: 1_700_000_000 } })).toEqual({
      serviceId: '1',
      startTime: 1_700_000_000_000,
    })
  })

  it('読み取れない形は null', () => {
    expect(toStreamMeta(undefined)).toBeNull()
    expect(toStreamMeta({ data: { isLive: true } })).toBeNull()
    expect(toStreamMeta({ service: { id: 'a' } })).toBeNull()
  })

  it('isLive が届いていなければ、isLive を持たない (配信状態は変えない)', () => {
    expect(toStreamMeta({ service: { id: 'a' }, data: { viewer: 10 } })).toEqual({ serviceId: 'a' })
  })
})
