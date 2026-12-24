// src/sdk/subscribe/GetWaitingList.ts
import type { OrderItem } from '@onecomme.com/onesdk/types/Order'
import { addWaitingListListener } from '@/sdk/connection/OneSDKHub'
import { createHubSubscriber } from './createHubSubscriber'

/** 参加待ちリストの購読 */
export const waitingListSubscriber = createHubSubscriber<OrderItem[]>(addWaitingListListener)
