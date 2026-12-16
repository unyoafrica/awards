import type { CurrencyCode, ISODate, Minor, PaymentMethod } from './types'

const DEFAULT_TZ = 'Africa/Lagos'
const LOCALE = 'en-NG'

function minorDigits(currency: CurrencyCode) {
  return new Intl.NumberFormat(LOCALE, { style: 'currency', currency }).resolvedOptions().maximumFractionDigits ?? 2
}

/** Splits an amount into the parts a document prints: sign, currency code, whole units and minor units. */
export function moneyParts(amount: Minor, currency: CurrencyCode) {
  const digits = minorDigits(currency)
  const abs = Math.abs(amount)
  const major = Math.trunc(abs / 10 ** digits)
  const minor = abs % 10 ** digits
  return {
    negative: amount < 0,
    code: currency,
    major: new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 0 }).format(major),
    minor: digits > 0 ? String(minor).padStart(digits, '0') : '',
  }
}

/** "NGN 1,000.00". Uses the ISO code, which every font draws and every reader recognises. */
export function formatMoney(amount: Minor, currency: CurrencyCode) {
  const p = moneyParts(amount, currency)
  return `${p.negative ? '−' : ''}${p.code} ${p.major}${p.minor ? `.${p.minor}` : ''}`
}

/** True for a calendar date with no time ("2026-12-14"), as some records store payment dates. */
const isDateOnly = (iso: ISODate) => /^\d{4}-\d{2}-\d{2}$/.test(iso)

export function formatDate(iso: ISODate, timeZone = DEFAULT_TZ) {
  if (isDateOnly(iso)) timeZone = 'UTC' // a bare date is midnight UTC; read it in UTC so the day cannot shift
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long', year: 'numeric', timeZone }).format(
    new Date(iso),
  )
}

export function formatShortDate(iso: ISODate, timeZone = DEFAULT_TZ) {
  return new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'short', year: 'numeric', timeZone }).format(
    new Date(iso),
  )
}

export function formatTime(iso: ISODate, timeZone = DEFAULT_TZ) {
  return new Intl.DateTimeFormat(LOCALE, { hour: 'numeric', minute: '2-digit', hour12: true, timeZone })
    .format(new Date(iso))
    .toUpperCase()
}

/** "14 December 2026, 11:43 AM", or just "14 December 2026" when the record has no time. */
export function formatDateTime(iso: ISODate, timeZone = DEFAULT_TZ) {
  if (isDateOnly(iso)) return formatDate(iso, timeZone)
  return `${formatDate(iso, timeZone)}, ${formatTime(iso, timeZone)}`
}

const METHOD_LABELS: Record<string, string> = {
  card: 'Card',
  bank_transfer: 'Bank transfer',
  ussd: 'USSD',
  wallet: 'Qart wallet',
  cash: 'Cash',
  pos: 'POS terminal',
  payment_link: 'Payment link',
}

export function formatMethod(method?: PaymentMethod, detail?: string) {
  if (!method) return detail
  const label = METHOD_LABELS[method] ?? method
  return detail ? `${label} · ${detail}` : label
}

/** Groups a token or PIN into blocks of four for reading aloud and typing into a meter. */
export function groupDigits(value: string, size = 4) {
  const compact = value.replace(/\s+/g, '')
  if (!/^\d+$/.test(compact)) return value
  return compact.match(new RegExp(`.{1,${size}}`, 'g'))!.join(' ')
}

export function formatAddress(a?: { line1: string; line2?: string; city?: string; state?: string; country?: string }) {
  if (!a) return undefined
  return [a.line1, a.line2, [a.city, a.state].filter(Boolean).join(', '), a.country].filter(Boolean).join(', ')
}
