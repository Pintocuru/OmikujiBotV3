// server/core/handlers/userStatsHandler.updateUser.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'
import { USER_TAG_KEY_MAX_LENGTH, USER_TAG_VALUE_MAX_LENGTH } from '@/types/api'

const state = vi.hoisted(() => ({ userStats: null as any, commentUsers: [] as any[] }))

vi.mock('@server/core/services/fileSystemService', () => ({
  loadFile: async (_root: string | null, name: string) => {
    if (name !== 'userStats.json' || state.userStats === null)
      throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return JSON.parse(JSON.stringify(state.userStats))
  },
  saveFile: async (_root: string | null, name: string, content: string) => {
    if (name === 'userStats.json') state.userStats = JSON.parse(content)
  },
  moveFile: async () => undefined,
}))
vi.mock('@server/core/services/userListService', () => ({
  getCommentUsers: () => state.commentUsers,
  resetCommentUsers: () => undefined,
  seedCommentUsers: () => undefined,
}))
vi.mock('@server/core/services/streamActivityService', () => ({ getStreamActivity: () => new Map() }))

type Handler = typeof import('./userStatsHandler')

describe('userStatsHandler: ユーザー情報の更新経路 (addScore / set / setTag / badges)', () => {
  let handler: Handler

  beforeEach(async () => {
    vi.resetModules()
    state.userStats = null
    state.commentUsers = []
    handler = await import('./userStatsHandler')
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('コメント由来ユーザーへの操作時に名前とアイコンを操作結果へ保存する', async () => {
    state.commentUsers = [{ userId: 'u1', userName: '視聴者A', profileImage: 'https://example.com/a.png' }]

    const result = await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 5 }] })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1).toMatchObject({
      score: 5,
      userName: '視聴者A',
      profileImage: 'https://example.com/a.png',
    })
  })

  it('addScore は正の値で加算し、負の値で減算し、0 では変化しない', async () => {
    await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 10 }] })
    await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: -4 }] })
    expect(state.userStats.users.u1.score).toBe(6)

    const result = await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 0 }] })
    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.score).toBe(6)
  })

  it('set に score を入れても置換として適用されない', async () => {
    await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 5 }] })
    const result = await handler.updateUserStats({ updates: [{ userId: 'u1', set: { score: 99, title: '称号' } }] })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.score).toBe(5)
    expect(state.userStats.users.u1.title).toBe('称号')
  })

  it('set に badges を入れても置換として適用されず、付与済みのバッジが残る', async () => {
    const a = { url: 'a', label: 'A' }
    await handler.updateUserStats({ updates: [{ userId: 'u1', addBadges: [a] }] })
    const result = await handler.updateUserStats({
      updates: [{ userId: 'u1', set: { badges: [{ url: 'x', label: 'X' }] } as any }],
    })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.badges).toEqual([a])
  })

  it('古いコンソールが set に pinned / order を入れても、黙って無視される', async () => {
    const result = await handler.updateUserStats({
      updates: [{ userId: 'u1', set: { title: '称号', pinned: true, order: 3 } as any }],
    })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.title).toBe('称号')
    expect(state.userStats.users.u1).not.toHaveProperty('pinned')
    expect(state.userStats.users.u1).not.toHaveProperty('order')
  })

  it('pinned / order が残った保存済みファイルも読め、それ以外の値はそのまま読める', async () => {
    state.userStats = {
      revision: 3,
      baseRevision: 0,
      users: { u1: { rev: 3, updatedAt: 1, score: 7, team: 'primary', pinned: true, order: 2, title: '覇者' } },
    }
    const result = await handler.loadUserStats()

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.users.u1).toMatchObject({ score: 7, team: 'primary', title: '覇者' })
    expect(result.data.users.u1).not.toHaveProperty('pinned')
    expect(result.data.users.u1).not.toHaveProperty('order')
  })

  it('保存済みの score / badges は load でそのまま読める', async () => {
    const badge = { url: 'a', label: 'A' }
    state.userStats = {
      revision: 2,
      baseRevision: 0,
      users: { u1: { rev: 2, updatedAt: 1, score: 7, badges: [badge], title: '覇者' } },
    }
    const result = await handler.loadUserStats()

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.users.u1).toMatchObject({ score: 7, badges: [badge], title: '覇者' })
  })

  it('tags は Record のまま保存・load-user-stats・load-users を往復し、空も {} で扱う', async () => {
    const added = await handler.addManualUser({ userName: 'タグユーザー' })
    expect(added.code).toBe(HTTP.OK)
    const { userId } = added.data
    const tags = { role: '参加者', note: '' }

    const updated = await handler.updateUserStats({ updates: [{ userId, set: { tags } }] })
    expect(updated.code).toBe(HTTP.OK)

    const loadedStats = await handler.loadUserStats()
    expect(loadedStats.code).toBe(HTTP.OK)
    expect(loadedStats.data.users[userId].tags).toEqual(tags)

    const loadedUsers = await handler.loadUsers()
    expect(loadedUsers.code).toBe(HTTP.OK)
    expect(loadedUsers.data.users.find((user: { userId: string }) => user.userId === userId).tags).toEqual(tags)

    await handler.updateUserStats({ updates: [{ userId, set: { tags: {} } }] })
    const loadedEmptyUsers = await handler.loadUsers()
    expect(loadedEmptyUsers.data.users.find((user: { userId: string }) => user.userId === userId).tags).toEqual({})
  })

  describe('setTag (tags の key 単位の置換)', () => {
    const tagsOf = (userId: string) => state.userStats.users[userId].tags

    it('同じ key に異なる value を続けて送ると、後の value に置き換わる', async () => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key: 'pref', value: '東京' } }] })
      const result = await handler.updateUserStats({
        updates: [{ userId: 'u1', setTag: { key: 'pref', value: '大阪' } }],
      })

      expect(result.code).toBe(HTTP.OK)
      expect(tagsOf('u1')).toEqual({ pref: '大阪' })
    })

    it('ある key の置換は、他の key の値を変更しない', async () => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', set: { tags: { pref: '東京', role: '参加者' } } }] })
      await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key: 'pref', value: '大阪' } }] })
      expect(tagsOf('u1')).toEqual({ pref: '大阪', role: '参加者' })

      await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key: 'birthday', value: '0101' } }] })
      expect(tagsOf('u1')).toEqual({ pref: '大阪', role: '参加者', birthday: '0101' })
    })

    it('他のユーザーの tags には影響しない', async () => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key: 'pref', value: '東京' } }] })
      await handler.updateUserStats({ updates: [{ userId: 'u2', setTag: { key: 'pref', value: '大阪' } }] })

      expect(tagsOf('u1')).toEqual({ pref: '東京' })
      expect(tagsOf('u2')).toEqual({ pref: '大阪' })
    })

    it('value が空文字でも key は残り、値だけが空になる', async () => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', set: { tags: { pref: '東京', role: '参加者' } } }] })
      const result = await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key: 'pref', value: '' } }] })

      expect(result.code).toBe(HTTP.OK)
      expect(tagsOf('u1')).toEqual({ pref: '', role: '参加者' })
      expect(Object.keys(tagsOf('u1'))).toContain('pref')
    })

    it('tags が未設定のユーザーにも、setTag だけで登録できる', async () => {
      const result = await handler.updateUserStats({
        updates: [{ userId: 'new', setTag: { key: 'pref', value: '東京' } }],
      })

      expect(result.code).toBe(HTTP.OK)
      expect(tagsOf('new')).toEqual({ pref: '東京' })
    })

    it('上限ちょうどの key / value は受け付ける', async () => {
      const key = 'k'.repeat(USER_TAG_KEY_MAX_LENGTH)
      const value = 'v'.repeat(USER_TAG_VALUE_MAX_LENGTH)
      const result = await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key, value } }] })

      expect(result.code).toBe(HTTP.OK)
      expect(tagsOf('u1')).toEqual({ [key]: value })
    })

    it.each([
      ['value が配列', { key: 'pref', value: ['東京', '大阪'] }],
      ['value が数値', { key: 'pref', value: 1 }],
      ['value が null', { key: 'pref', value: null }],
      ['value がない', { key: 'pref' }],
      ['key がない', { value: '東京' }],
      ['key が空文字', { key: '', value: '東京' }],
      ['key が空白だけ', { key: '  ', value: '東京' }],
      ['key が上限超過', { key: 'k'.repeat(USER_TAG_KEY_MAX_LENGTH + 1), value: '東京' }],
      ['value が上限超過', { key: 'pref', value: 'v'.repeat(USER_TAG_VALUE_MAX_LENGTH + 1) }],
      ['key が __proto__', { key: '__proto__', value: '東京' }],
    ])('不正な入力 (%s) は badRequest になり、保存データを変更しない', async (_name, setTag) => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', set: { tags: { pref: '東京' } } }] })
      const before = JSON.parse(JSON.stringify(state.userStats))

      const result = await handler.updateUserStats({ updates: [{ userId: 'u1', setTag }] })

      expect(result.code).toBe(HTTP.BAD_REQUEST)
      expect(state.userStats).toEqual(before)
    })

    it('1つでも不正な更新が混ざると、そのリクエスト全体を拒否する', async () => {
      const result = await handler.updateUserStats({
        updates: [
          { userId: 'u1', setTag: { key: 'pref', value: '東京' } },
          { userId: 'u2', setTag: { key: 'pref', value: ['大阪'] } },
        ],
      })

      expect(result.code).toBe(HTTP.BAD_REQUEST)
      expect(state.userStats).toBeNull()
    })

    it('set / setTag / addScore / removeBadges / addBadges のどれもない更新は拒否する', async () => {
      const result = await handler.updateUserStats({ updates: [{ userId: 'u1' }] })

      expect(result.code).toBe(HTTP.BAD_REQUEST)
    })

    it('適用順序: set → setTag → addScore → removeBadges → addBadges (複合リクエスト)', async () => {
      const a = { url: 'a', label: 'A' }
      const b = { url: 'b', label: 'B' }
      await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 1, addBadges: [a] }] })

      const result = await handler.updateUserStats({
        updates: [
          {
            userId: 'u1',
            set: { tags: { pref: '東京', role: '参加者' }, title: '称号' },
            setTag: { key: 'pref', value: '大阪' },
            addScore: 10,
            removeBadges: [a],
            addBadges: [b],
          },
        ],
      })

      expect(result.code).toBe(HTTP.OK)
      const user = state.userStats.users.u1
      // set.tags で置き換えたあとに setTag が適用される (set の pref=東京 を setTag の 大阪 が上書きし、role は残る)
      expect(user.tags).toEqual({ pref: '大阪', role: '参加者' })
      expect(user.title).toBe('称号')
      expect(user.score).toBe(11)
      expect(user.badges).toEqual([b])
    })

    it('set.tags と setTag が同じ update にあるときは、set で全体を置き換えてから setTag で key を足す', async () => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', set: { tags: { old: 'x' } } }] })
      await handler.updateUserStats({
        updates: [{ userId: 'u1', set: { tags: { role: '参加者' } }, setTag: { key: 'pref', value: '東京' } }],
      })

      // set が tags 全体を置き換え (old は消える) → その上に setTag が pref を足す
      expect(tagsOf('u1')).toEqual({ role: '参加者', pref: '東京' })
    })

    it('同じ userId の更新が複数あるときは、配列の順に適用する', async () => {
      const result = await handler.updateUserStats({
        updates: [
          { userId: 'u1', setTag: { key: 'pref', value: '東京' } },
          { userId: 'u1', setTag: { key: 'pref', value: '大阪' } },
          { userId: 'u1', setTag: { key: 'role', value: '参加者' } },
        ],
      })

      expect(result.code).toBe(HTTP.OK)
      expect(tagsOf('u1')).toEqual({ pref: '大阪', role: '参加者' })
    })

    it('constructor など Object のプロパティ名と同じ key も、通常の key として保存できる', async () => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key: 'constructor', value: 'x' } }] })

      expect(Object.keys(tagsOf('u1'))).toEqual(['constructor'])
      expect(tagsOf('u1').constructor).toBe('x')
    })

    it('置換結果が load-user-stats で読める (差分に含まれる)', async () => {
      await handler.updateUserStats({ updates: [{ userId: 'u1', setTag: { key: 'pref', value: '東京' } }] })
      const loaded = await handler.loadUserStats()

      expect(loaded.code).toBe(HTTP.OK)
      expect(loaded.data.users.u1.tags).toEqual({ pref: '東京' })
    })
  })
})
