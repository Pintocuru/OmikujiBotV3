// src/types/core/AppStatus.ts

// 表示の状態 (データを読み込めて画面を出せるか。'error' は画面を出せない致命的な失敗のときだけ)
export type AppStatus = 'initializing' | 'ready' | 'error'

// 受信(WebSocket)の状態: コメントなどをわんコメから受け取れているか。表示の状態とは独立
export type ReceiveStatus = 'connecting' | 'connected' | 'disconnected'

// HTTP の状態: 投稿・枠の操作・プラグイン同期などに使う HTTP が使えるか (file:// で開いたときなどは 'unavailable')
export type HttpStatus = 'unknown' | 'available' | 'unavailable'
