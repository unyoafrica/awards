import type { ReactNode } from 'react'
import type { Charge, CurrencyCode, Totals } from '../model/types'
import { Icon } from './Icon'
import { Money } from './Money'

/**
 * The financial summary, in three bands so the arithmetic reads top to bottom:
 *   1. how the total is built (subtotal, discount, tax, charges),
 *   2. the total,
 *   3. settlement: what has been paid against it and what is still owed.
 * Zero-value optional rows (discount, charges) are left out; tax always shows, even at zero, because it is
 * a field customers and auditors look for.
 */
export function Summary({
  totals,
  currency,
  taxLabel = 'VAT',
  taxRate,
  charges = [],
  totalLabel = 'Total',
  paidLabel = 'Applied payments',
  outstandingLabel = 'Outstanding balance',
  emphasis = 'outstanding-when-owed',
}: {
  totals: Totals
  currency: CurrencyCode
  taxLabel?: string
  taxRate?: number
  charges?: Charge[]
  totalLabel?: string
  paidLabel?: string
  outstandingLabel?: string
  /**
   * Receipts mark the outstanding row as settled or owed. Invoices set it as a solid "amount due" bar instead,
   * because on an invoice the balance is the point of the document.
   */
  emphasis?: 'outstanding-when-owed' | 'due'
}) {
  const settled = totals.outstanding <= 0
  const chargeRows = charges.length ? charges : totals.charges ? [{ label: 'Other charges', amount: totals.charges }] : []

  return (
    <div className="q-summary">
      <dl className="q-summary__build">
        <Row label="Subtotal">
          <Money amount={totals.subtotal} currency={currency} />
        </Row>
        {totals.discount > 0 && (
          <Row label="Discount">
            <Money amount={totals.discount} currency={currency} signed />
          </Row>
        )}
        <Row label={taxRate !== undefined ? `${taxLabel} (${taxRate}%)` : taxLabel}>
          <Money amount={totals.tax} currency={currency} />
        </Row>
        {chargeRows.map((c) => (
          <Row key={c.label} label={c.label}>
            <Money amount={c.amount} currency={currency} />
          </Row>
        ))}
      </dl>
      <dl className="q-summary__total">
        <Row label={totalLabel}>
          <Money amount={totals.total} currency={currency} />
        </Row>
      </dl>
      <dl className="q-summary__settle">
        <Row label={paidLabel}>
          <Money amount={totals.paid} currency={currency} signed />
        </Row>
        <Row
          label={outstandingLabel}
          className={
            emphasis === 'due' ? 'q-summary__row--due' : settled ? 'q-summary__row--settled' : 'q-summary__row--owed'
          }
          note={
            emphasis === 'due' ? undefined : settled ? (
              <span className="q-summary__note">
                <Icon name="check" size={14} /> Settled
              </span>
            ) : (
              <span className="q-summary__note">Still to pay</span>
            )
          }
        >
          <Money amount={totals.outstanding} currency={currency} />
        </Row>
      </dl>
    </div>
  )
}

function Row({
  label,
  note,
  className,
  children,
}: {
  label: string
  note?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`q-summary__row ${className ?? ''}`}>
      <dt>
        {label}
        {note}
      </dt>
      <dd>{children}</dd>
    </div>
  )
}
