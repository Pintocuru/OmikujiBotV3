// src/generator/stores/UserStats/UserStatsControlSync.ts
// サーバーの操作結果 (LiveConsole で操作した score / team / order / pinned / tags / title / badges) を受け取り、
// コメント由来の名簿 (UserStatsManager) との合成ビュー (UserStatsRecord) を提供する。
//
// - 操作結果はサーバーが正。Manager のレコードには操作結果を持たせないため、合成は読み取り時 (getRecord / getAll) に行う
// - まだコメントしていないユーザーの操作結果も、ここで持っておく。そのユーザーが初めてコメントしたときも、同じ合成で反映される
// - 手動で追加したユーザー (isManual) は、コメントしなくても、操作結果から名簿に作る
// - 画面から getRecord / getAll を computed で読めば、コメントの記録 (Manager の shallowReactive な Map) と
//   操作結果の取り込み (このクラスの shallowReactive な Map) の両方に追従する
// - 優勝状態 (winner) は合成ビューには混ぜず、このクラスが単独で持つ (保存先を shallowReactive にすると、画面が追従する)
import { UserStatsEntrySchema } from '@/types/api'
import type {
  UserListItemType,
  UserStatsControlFieldsType,
  UserStatsControlType,
  UserStatsEntry,
  UserStatsLoadResponseType,
  TeamScoresType,
  UserStatsRecord,
  WinnerType,
} from '@/types/api'
import type { UserStatsManager } from '@/common/UserStats/UserStatsManager'

/** 操作結果がないとき (リセット後など) の値 */
const DEFAULT_FIELDS: UserStatsControlFieldsType = {
  score: 0,
  team: null,
  order: undefined,
  pinned: undefined,
  tags: {},
  title: '',
  badges: [],
}

const toFields = (control: UserStatsControlType | undefined): UserStatsControlFieldsType =>
  control
    ? {
        score: control.score ?? 0,
        team: control.team ?? null,
        order: control.order || undefined, // 0 は席順なし
        pinned: control.pinned || undefined,
        tags: control.tags ?? {},
        title: control.title ?? '',
        badges: control.badges ?? [],
      }
    : DEFAULT_FIELDS

export class UserStatsControlSync {
  private readonly controls: Map<string, UserStatsControlType>
  private readonly winnerStore: { current: WinnerType | null }
  private readonly teamScoresStore: { current: TeamScoresType }
  private lastRevision: number | undefined

  /**
   * @param manager コメント由来の名簿
   * @param controls 操作結果の保存先。既定は普通の Map (Vue に依存しない使い方のとき)。
   *   画面から変更を追跡したい generator は、shallowReactive(new Map()) を渡す (Manager の保存先と同じ考え方)。
   */
  constructor(
    private readonly manager: UserStatsManager,
    controls: Map<string, UserStatsControlType> = new Map(),
    winnerStore: { current: WinnerType | null } = { current: null },
    teamScoresStore: { current: TeamScoresType } = { current: {} }
  ) {
    this.controls = controls
    this.winnerStore = winnerStore
    this.teamScoresStore = teamScoresStore
    // コメントで記録が作られた (更新された) ときに、手動ユーザーの作成・削除を反映する
    manager.onUpdate((record) => this.applyTo(record.userId))
  }

  /** 次に load-user-stats へ渡す since (まだ取り込んでいなければ undefined = 全件) */
  get revision(): number | undefined {
    return this.lastRevision
  }

  /** 現在の優勝状態 (優勝がなければ null。リアクティブな保存先を渡していれば、画面が追従する) */
  get winner(): WinnerType | null {
    return this.winnerStore.current
  }

  /** チーム自体の得点 (チームの合計は、メンバーの合計 + この値。リアクティブな保存先を渡していれば、画面が追従する) */
  get teamScores(): TeamScoresType {
    return this.teamScoresStore.current
  }

  /**
   * load-user-stats の結果を取り込む
   * isFull のときは、保持している操作結果をこの内容で置き換える (含まれないユーザーは、操作結果なしに戻る)
   * 優勝状態 (winner) は、差分取得でも常に応答の値で置き換える
   */
  apply(response: UserStatsLoadResponseType): void {
    const changed = new Set(Object.keys(response.users))

    if (response.isFull) {
      for (const userId of this.controls.keys()) changed.add(userId)
      this.controls.clear()
    }
    for (const [userId, control] of Object.entries(response.users)) this.controls.set(userId, control)

    // 手動ユーザーの作成・削除だけを名簿に反映する (合成は読み取り時に行う)
    for (const userId of changed) this.applyTo(userId)
    this.winnerStore.current = response.winner ?? null
    this.teamScoresStore.current = response.teamScores ?? {}
    this.lastRevision = response.revision
  }

  /** 合成ビュー 1件: コメント由来の値に、操作結果を重ねて返す (名簿にいないユーザーは null) */
  getRecord(userId: string): UserStatsRecord | null {
    const entry = this.manager.get(userId)
    if (!entry) return null
    return { ...entry, ...toFields(this.controls.get(userId)) }
  }

  /** 合成ビューの全件 (名簿にいるユーザー。コメントしない手動ユーザーは apply が名簿に作る) */
  getAll(): UserStatsRecord[] {
    return this.manager.getAll().map((entry) => ({ ...entry, ...toFields(this.controls.get(entry.userId)) }))
  }

  /**
   * サーバー側名簿 (load-users) のコメント由来ユーザーを、Generator 側名簿に取り込む
   * - 開発サーバーでは、ダミーユーザーはサーバー側名簿にだけ seed され、Generator はコメントを受け取れない。
   *   そのままだと操作結果 (team / score) が届いても名簿にいないため合成ビューに載らず、表示されない
   * - 手動ユーザーは操作結果 (apply) が名簿に作るため、ここでは扱わない
   * - 既に名簿にいるユーザーは、サーバーの最終コメント時刻が新しいときだけ更新する
   *   (Generator 自身が受け取ったコメントのほうが新しい場合は上書きしない)
   */
  applyRoster(users: UserListItemType[]): void {
    for (const user of users) {
      if (user.isManual) continue
      const existing = this.manager.get(user.userId)
      if (existing && user.lastCommentAt <= existing.lastVisit) continue

      const entry: UserStatsEntry = UserStatsEntrySchema.parse({
        userId: user.userId,
        userName: user.userName,
        profileImage: user.profileImage,
        timestamp: user.lastCommentAt,
        tc: Math.max(existing?.tc ?? 0, user.commentCount),
        no: user.streamCommentCount,
        isSyoken: user.commentCount === 1,
        giftPrice: Math.max(existing?.giftPrice ?? 0, user.giftPrice),
        lastVisit: user.lastCommentAt,
        lastComment: user.lastComment,
        platformBadges: user.platformBadges,
        platformAccessLevel: user.platformAccessLevel,
      })
      this.manager.upsert(entry)
    }
  }

  /**
   * 手動ユーザーがいなければ記録を作り直す
   * (配信開始やコメントのクリアで UserStatsManager がリセットされると、手動ユーザーも消えるため)
   */
  restoreManualUsers(): void {
    for (const [userId, control] of this.controls) {
      if (control.isManual && !control.isRemoved && !this.manager.get(userId)) this.applyTo(userId)
    }
  }

  /** 手動ユーザーの作成・削除を、UserStatsManager (名簿) に反映する */
  private applyTo(userId: string): void {
    const control = this.controls.get(userId)
    if (!control?.isManual) return // コメントしていないユーザーの操作結果は、ここでは名簿に載せない

    if (control.isRemoved) {
      this.manager.remove(userId)
      return
    }
    if (!this.manager.get(userId)) {
      // コメントしていないユーザー: 名前だけの記録を作る
      this.manager.upsert(UserStatsEntrySchema.parse({ userId, userName: control.userName ?? userId, lastVisit: 0 }))
    }
  }
}
