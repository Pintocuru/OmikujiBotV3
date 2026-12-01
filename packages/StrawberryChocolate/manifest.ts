// packages/StrawberryChocolate/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/defineManifest'
import { commentBubbleLayout } from '@/layout/layouts'

export const manifest = defineManifest({
  layouts: [commentBubbleLayout],
})
