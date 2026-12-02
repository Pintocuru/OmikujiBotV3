// packages/StrawberryChocolate/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/defineManifest'
import { commentBubbleLayout } from '@/layout/commentBubble.layout'

export const manifest = defineManifest({
  layouts: [commentBubbleLayout],
  componentSets: { commentBubble: ['bubble', 'messageBoard'] },
})
