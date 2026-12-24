// src/sdk/subscribe/GetSetList.ts
import { addSetListListener, type SetListUpdate } from '@/sdk/connection/OneSDKHub'
import { createHubSubscriber } from './createHubSubscriber'

/** セットリストとリクエストの購読 */
export const setListSubscriber = createHubSubscriber<SetListUpdate>(addSetListListener)
