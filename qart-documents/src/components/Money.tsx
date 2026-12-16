import { moneyParts } from '../model/format'
import type { CurrencyCode, Minor } from '../model/types'

/**
 * An amount as documents print it: "NGN 1,000.00". At display sizes the currency code and the minor units step down
 * so the whole units carry the reading, the way a bank statement's headline figure does.
 */
export function Money({
  amount,
  currency,
  size = 'inline',
  signed = false,
  bare = false,
}: {
  amount: Minor
  currency: CurrencyCode
  size?: 'inline' | 'hero' | 'due'
  /** Print a minus for amounts taken off (discounts, payments applied). */
  signed?: boolean
  /** Leave out the currency code, for table columns whose heading already names it. */
  bare?: boolean
}) {
  const p = moneyParts(amount, currency)
  const minus = p.negative || (signed && amount !== 0) ? '−' : ''
  const label = `${minus ? 'minus ' : ''}${p.code} ${p.major}${p.minor ? `.${p.minor}` : ''}`
  if (size === 'inline') {
    return (
      <span className="q-money">
        {minus}
        {!bare && <>{p.code}&nbsp;</>}
        {p.major}
        {p.minor && `.${p.minor}`}
      </span>
    )
  }
  return (
    <span className={`q-money q-money--${size}`} aria-label={label}>
      <span className="q-money__code" aria-hidden="true">
        {minus}
        {p.code}
      </span>
      <span className="q-money__major" aria-hidden="true">
        {p.major}
      </span>
      {p.minor && (
        <span className="q-money__minor" aria-hidden="true">
          .{p.minor}
        </span>
      )}
    </span>
  )
}
