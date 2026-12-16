import type { CurrencyCode, ISODate, Minor, SalesReceiptData } from './types'

/**
 * The fields the current Qart sales receipt prints, in one flat record. If the existing receipt is fed by a payload
 * with these fields, pass it through `fromLegacySalesReceipt` and the new template renders the same numbers:
 * subtotal, VAT, total, applied payments and outstanding are carried over as ledger totals, not recomputed.
 *
 * ASSUMPTION: the field names below describe the current receipt's content; they were not read from its source code,
 * which is not in this repository. Rename them to match the real payload when wiring this in.
 */
export type LegacySalesReceipt = {
  merchantName: string
  receiptNumber: string
  customerName: string
  customerEmail?: string
  paymentDate: ISODate
  currency?: CurrencyCode
  items: { description: string; amount: Minor; quantity?: number; unitPrice?: Minor }[]
  subtotal: Minor
  vat: Minor
  total: Minor
  appliedPayments: Minor
  outstanding: Minor
}

export function fromLegacySalesReceipt(r: LegacySalesReceipt): SalesReceiptData {
  return {
    receiptNumber: r.receiptNumber,
    currency: r.currency ?? 'NGN',
    issuedAt: r.paymentDate,
    merchant: { name: r.merchantName },
    customer: { name: r.customerName, email: r.customerEmail },
    items: r.items.map((i) => ({
      description: i.description,
      quantity: i.quantity ?? 1,
      unitPrice: i.unitPrice ?? Math.round(i.amount / (i.quantity ?? 1)),
    })),
    taxLabel: 'VAT',
    payments:
      r.appliedPayments > 0 ? [{ amount: r.appliedPayments, paidAt: r.paymentDate }] : [],
    totals: {
      subtotal: r.subtotal,
      tax: r.vat,
      total: r.total,
      paid: r.appliedPayments,
      outstanding: r.outstanding,
    },
  }
}
