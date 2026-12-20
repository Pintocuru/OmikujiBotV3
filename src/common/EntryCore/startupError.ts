// src/common/EntryCore/startupError.ts
// 起動時の登録に失敗したとき、原因を画面に出す(Vue・i18n・OneSDK に依存しない素の DOM)
// - 登録が例外で止まると、入口(index.html)側には「mountGenerator が見つかりません」しか残らず、
//   本当の原因がコンソールにしか出ない。OBS では見えないので、画面にも出す

const errorText = (error: unknown): string => {
  if (error instanceof Error) return error.message
  return String(error)
}

/** 起動に失敗した原因を、#App(無ければ body)に表示する */
export const showStartupError = (error: unknown): void => {
  const host = document.getElementById('App') ?? document.body

  const panel = document.createElement('div')
  panel.setAttribute('role', 'alert')
  panel.style.cssText =
    'margin:8px;padding:12px 16px;border-radius:12px;background:#7f1d1d;color:#fff;' +
    'font:14px/1.5 sans-serif;max-width:720px;white-space:pre-wrap;word-break:break-word;'

  const title = document.createElement('p')
  title.style.cssText = 'margin:0 0 6px;font-weight:bold;'
  title.textContent = '起動時の登録に失敗しました / Startup registration failed'

  const body = document.createElement('p')
  body.style.cssText = 'margin:0;font-size:12px;'
  body.textContent = errorText(error)

  panel.append(title, body)
  host.replaceChildren(panel)
}
