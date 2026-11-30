// tools/viteBuild/projectFactory/defaults.ts

/**
 * プロジェクト共通セット
 **/
export const DEFAULT_FILES_TO_COPY = [
  { from: 'assets/entry/script.js', to: 'script.js' },
  { from: 'packages/OmikujiBot/sounds/core/', to: 'sounds/core/' },
]

/**
 * ジェネレーター (main.ts) を同梱するパッケージの index.html
 **/
export const GENERATOR_FILES_TO_COPY = [{ from: 'assets/entry/index.html', to: 'index.html' }]

/**
 * Console 専用パッケージ (withGenerator: false) の index.html (console.html へ振り分けるだけの入口)
 **/
export const CONSOLE_GATE_FILES_TO_COPY = [{ from: 'assets/entry/console-gate.html', to: 'index.html' }]

/**
 * エディターを同梱するパッケージだけに足すファイル
 **/
export const EDITOR_FILES_TO_COPY = [{ from: 'assets/entry/editor.html', to: 'editor.html' }]

/**
 * LiveConsole (console.ts) を同梱するパッケージだけに足すファイル
 **/
export const CONSOLE_FILES_TO_COPY = [{ from: 'assets/entry/console.html', to: 'console.html' }]
