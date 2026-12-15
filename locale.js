import polish from './polish.js'

// English strings remain the identifiers for game rules and saved progress.
// Match the longest authored phrase first in labels assembled with live values.
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
let phrases
export let language = 'en'
export function setLanguage(code) {
  language = code === 'pl' ? 'pl' : 'en'
  document.documentElement.lang = language
  if (language === 'pl' && !phrases) {
    const keys = Object.keys(polish).sort((a, b) => b.length - a.length)
    phrases = new RegExp(
      '(?<!\\p{L})(?:' + keys.map((k) => escape(k).replaceAll(' ', '\\s+')).join('|') + ')(?!\\p{L})',
      'gu',
    )
  }
}
const normalize = (text) => text.replace(/\s+/gu, ' ')
export function tr(text) {
  if (language !== 'pl' || !text || typeof text !== 'string') return text
  const key = normalize(text)
  if (Object.hasOwn(polish, key)) return polish[key]
  return text.replace(phrases, (match) => polish[normalize(match)])
}

// Keep the HTML, CSS classes, SVG paths and key bindings intact.
export function trHTML(html) {
  if (language !== 'pl') return html
  const exact = normalize(html)
  if (Object.hasOwn(polish, exact)) return polish[exact]
  return html.replace(/<kbd(?:\s[^>]*)?>[^<]*<\/kbd>|<[^>]*>|[^<]+/gi, (part) => {
    if (/^<kbd/i.test(part)) return part.replace(/>Space</, '>Spacja<')
    return part.startsWith('<')
      ? part.replace(/aria-label="([^"]*)"/g, (_, label) => 'aria-label="' + tr(label) + '"')
      : tr(part)
  })
}
