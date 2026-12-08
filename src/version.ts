// src/version.ts
import package_json from '../package.json' with { type: 'json' }

// アプリケーションのバージョン情報
export const BUILD_DATE = buildDate()
export const BUILD_DATE_SHORT = buildDateShort()
export const APP_VERSION = package_json.version
export const DATA_VERSION = package_json.data_version
export const API_VERSION = package_json.api_version

function buildDate(): string {
  const d = new Date()
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}.${mm}.${dd}`
}

function buildDateShort(): string {
  const d = new Date()
  const yy = String(d.getFullYear()).slice(2)
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yy}${mm}${dd}`
}
