// server/core/productRoutes.ts
// Product (products/) のAPIルートを登録する。Product が無くても Engine 単体で動かすため、
// 呼び出し側 (plugin.ts / dev-api.ts) が「あれば読み込んだ登録関数」を渡す。
// registerApiRoutes は重複登録で throw するので、ここで 1 回だけに揃える。

type RegisterProductRoutes = () => void

let registered = false

export function registerProductRoutesOnce(registers: RegisterProductRoutes[]): void {
  if (registered) return
  registered = true
  for (const register of registers) register()
}
