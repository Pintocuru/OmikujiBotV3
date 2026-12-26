// src/common/LucideIcon/useLucideIcon.ts
import type { Component } from 'vue'
import * as L from '@lucide/vue'

// TODO(lucide): 旧名のエイリアスを、新しい名前へ置き換える (影響範囲が広いので、別作業でまとめて行う)
//   @lucide/vue 1.x では、旧名が別名として残っている (動作はする):
//   Home(House) / Code2(CodeXml) / UserSquare(SquareUser) / Filter(Funnel) / Edit(SquarePen) / MoreHorizontal(Ellipsis)
//   AlertTriangle・TriangleAlert(TriangleExclamationPoint) / XCircle(CircleX) / CircleHelp(CircleQuestionMark) など
//   使用箇所: この map のほか、ErrorInfo・ConnectionStatusIndicator・DialogItem、src 全体 (grep で洗い出す)
//   map のキー名 (LucideIconName) は多くの呼び出し元が参照するので、変えるときは呼び出し側も合わせる
//
// 追加手順: 該当カテゴリに1行足すだけ(import 側の編集は不要)。
// 分類は「使う場所」ではなく「意味」で決める。迷ったら末尾の「演出・装飾」へ。
export const lucideIconMap = {
  // ── イベント・通知 ──
  MessageSquare: L.MessageSquare,
  MessagesSquare: L.MessagesSquare,
  Timer: L.Timer,
  Clock: L.Clock,
  History: L.History,
  Hourglass: L.Hourglass,
  Activity: L.Activity,
  Zap: L.Zap,
  Bell: L.Bell,
  Megaphone: L.Megaphone,
  Gift: L.Gift,
  Play: L.Play,
  Flag: L.Flag,
  Flame: L.Flame,
  Star: L.Star,
  Coins: L.Coins,
  ShoppingBag: L.ShoppingBag,
  TrendingUp: L.TrendingUp,
  Equal: L.Equal,
  ArrowDownToLine: L.ArrowDownToLine,
  ArrowUpToLine: L.ArrowUpToLine,
  TrendingDown: L.TrendingDown,
  ArrowRight: L.ArrowRight,

  // ── 構造・レイアウト・ドキュメント ──
  Layers: L.Layers,
  LayoutGrid: L.LayoutGrid,
  Box: L.Box,
  Package: L.Package, // resolver の既定値(削除しない)
  Home: L.Home,
  ListChecks: L.ListChecks,
  ChartColumn: L.ChartColumn,
  Table: L.Table,
  Music: L.Music,
  ListOrdered: L.ListOrdered,
  Radio: L.Radio,
  FileText: L.FileText,
  FilePen: L.FilePen,

  // ── 人・ユーザー ──
  User: L.User,
  UserRound: L.UserRound,
  UserSquare: L.UserSquare,
  UserPlus: L.UserPlus,
  Users: L.Users,
  Crown: L.Crown,
  VenetianMask: L.VenetianMask,
  Bot: L.Bot,

  // ── 設定・調整 ──
  Settings: L.Settings,
  Sliders: L.Sliders,
  SlidersHorizontal: L.SlidersHorizontal,
  ToggleRight: L.ToggleRight,
  Cpu: L.Cpu,
  Palette: L.Palette,
  Type: L.Type,
  Image: L.ImageIcon,
  Languages: L.Languages,

  // ── 操作 ──
  Pencil: L.Pencil,
  Plus: L.Plus,
  CopyPlus: L.CopyPlus,
  Copy: L.Copy,
  ClipboardPaste: L.ClipboardPaste,
  ExternalLink: L.ExternalLink,
  Unlink: L.Unlink,
  Square: L.Square,
  Dices: L.Dices,
  ArrowUp: L.ArrowUp,
  ArrowDown: L.ArrowDown,
  RefreshCw: L.RefreshCw,
  Eraser: L.Eraser,
  Trash2: L.Trash2,
  Send: L.Send,
  Search: L.Search,
  Filter: L.Filter,
  Merge: L.Merge,
  Repeat: L.Repeat,
  Link: L.Link,
  RotateCw: L.RotateCw,

  // ── コード・識別子 ──
  Brackets: L.Brackets,
  Braces: L.Braces,
  Code2: L.Code2,
  Hash: L.Hash,
  Tag: L.Tag,
  Tags: L.Tags,
  Key: L.Key,

  // ── 状態・警告 ──
  Info: L.Info,
  TriangleAlert: L.TriangleAlert,
  Shield: L.Shield,
  Ban: L.Ban,
  Power: L.Power,
  PowerOff: L.PowerOff,

  // ── 演出・装飾(ゲーム・キャラ・遊び心) ──
  Trophy: L.Trophy,
  Gamepad2: L.Gamepad2,
  Swords: L.Swords,
  Sparkles: L.Sparkles,
  Smile: L.Smile,
  ThumbsUp: L.ThumbsUp,
  PartyPopper: L.PartyPopper,
  Volume2: L.Volume2,
  Rocket: L.Rocket,
  Apple: L.Apple,
  Bomb: L.Bomb,
  Rabbit: L.Rabbit,
  Flower2: L.Flower2,
  Clover: L.Clover,
  Shuffle: L.Shuffle,
  Armchair: L.Armchair,
  DraftingCompass: L.DraftingCompass,
} as const satisfies Record<string, Component>

// map から union 型を生成
export type LucideIconName = keyof typeof lucideIconMap

// map だけを参照する安全な resolver
export function resolveLucideIcon(iconName: LucideIconName | undefined): Component {
  return lucideIconMap[iconName ?? 'Package']
}
