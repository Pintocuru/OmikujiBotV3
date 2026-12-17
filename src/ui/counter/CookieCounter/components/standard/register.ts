// src/ui/counter/CookieCounter/components/standard/register.ts
import type { CookieComponentOf } from '@/types/ui/counter/CookieCounterSchema'
import {
  registerCookieCounterComponents,
  type CookieCounterComponent,
} from '@/ui/counter/CookieCounter/CookieCounterRegistry'

/**
 * CookieCounter 標準セット
 */
const standardComponents: Record<CookieComponentOf<'standard'>, CookieCounterComponent> = {
  pixelBadge: {
    labelKey: 'uiComponents.cookieCounter.pixelBadge.label',
    maxCounters: 8,
    isColor: true,
    maxCharacters: 0,
    loader: () => import('./PixelBadge.vue'),
  },
  puniBadge: {
    labelKey: 'uiComponents.cookieCounter.puniBadge.label',
    maxCounters: 8,
    isColor: true,
    maxCharacters: 0,
    loader: () => import('./PuniBadge.vue'),
  },
  sakura: {
    labelKey: 'uiComponents.cookieCounter.sakura.label',
    maxCounters: 2,
    isColor: false,
    maxCharacters: 2,
    loader: () => import('./Sakura.vue'),
  },
}

export const registerStandardCookieComponents = (select: ReadonlySet<string>) =>
  registerCookieCounterComponents({ standard: standardComponents }, select)
