import { formatMoney } from '../model/format'
import { lineGross, lineTotal } from '../model/totals'
import type { CurrencyCode, LineItem } from '../model/types'
import { Money } from './Money'

/**
 * The itemised table. The currency is named once in each money column's heading, so cells carry only figures.
 * In the stacked layout, where headings hide, the amount cell shows the code again.
 * Receipts show Item, Qty, Unit price, Amount. Invoices add Discount and Tax when any line has one.
 * In a narrow container (phones, thermal slips) the header hides and each row becomes two lines:
 * the item with "qty × unit price" under it, and the amount on the right.
 * In print, the header row repeats at the top of every page and rows never split across pages.
 */
export function ItemsTable({
  items,
  currency,
  variant = 'receipt',
}: {
  items: LineItem[]
  currency: CurrencyCode
  variant?: 'receipt' | 'invoice'
}) {
  const showDiscount = variant === 'invoice' && items.some((i) => i.discount)
  const showTax = variant === 'invoice' && items.some((i) => i.tax)
  const cur = <span className="q-items__cur"> ({currency})</span>
  const qty = (n: number) => new Intl.NumberFormat('en-NG', { maximumFractionDigits: 3 }).format(n)

  return (
    <table className={`q-items q-items--${variant}`}>
      <thead>
        <tr>
          <th scope="col" className="q-items__desc">
            {variant === 'invoice' ? 'Description' : 'Item'}
          </th>
          <th scope="col" className="q-num">
            Qty
          </th>
          <th scope="col" className="q-num">
            Unit price{cur}
          </th>
          {showDiscount && (
            <th scope="col" className="q-num">
              Discount{cur}
            </th>
          )}
          {showTax && (
            <th scope="col" className="q-num">
              Tax{cur}
            </th>
          )}
          <th scope="col" className="q-num">
            {variant === 'invoice' ? 'Line total' : 'Amount'}
            {cur}
          </th>
        </tr>
      </thead>
      <tbody>
        {items.map((item, i) => {
          const amount = variant === 'invoice' ? lineTotal(item) : lineGross(item)
          const extras = [
            showDiscount && item.discount ? `less ${formatMoney(item.discount, currency)}` : '',
            showTax && item.tax ? `tax ${formatMoney(item.tax, currency)}` : '',
          ].filter(Boolean)
          return (
            <tr key={`${i}-${item.description}`}>
              <td className="q-items__desc">
                <span className="q-items__name">{item.description}</span>
                {item.detail && <span className="q-items__detail">{item.detail}</span>}
                {/* Shown only in the stacked (narrow) layout, where the numeric columns are hidden. */}
                <span className="q-items__meta">
                  {qty(item.quantity)} × {formatMoney(item.unitPrice, currency)}
                  {extras.length > 0 && ` · ${extras.join(' · ')}`}
                </span>
              </td>
              <td className="q-num q-items__col">{qty(item.quantity)}</td>
              <td className="q-num q-items__col">
                <Money amount={item.unitPrice} currency={currency} bare />
              </td>
              {showDiscount && (
                <td className="q-num q-items__col">
                  {item.discount ? <Money amount={item.discount} currency={currency} signed bare /> : '—'}
                </td>
              )}
              {showTax && (
                <td className="q-num q-items__col">
                  {item.tax ? (
                    <>
                      <Money amount={item.tax} currency={currency} bare />
                      {item.taxRate !== undefined && <span className="q-items__rate">{item.taxRate}%</span>}
                    </>
                  ) : (
                    '—'
                  )}
                </td>
              )}
              <td className="q-num q-items__amount">
                <span className="q-items__amount-code">{currency}&nbsp;</span>
                <Money amount={amount} currency={currency} bare />
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
