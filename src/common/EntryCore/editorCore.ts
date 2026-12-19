// src/common/EntryCore/editorCore.ts
import i18n from '@/i18n/editorI18n'
import type { Component } from 'vue'
import { createBaseApp } from './core'

export function createAppNotOneSDK(AppComponent: Component, props?: Record<string, unknown>) {
  const app = createBaseApp(AppComponent, props)
  app.use(i18n)
  app.mount('#App')
}
