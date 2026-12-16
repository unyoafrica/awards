import type { BillPaymentData, Charge, InvoiceData, InvoiceStatus, LineItem, Payment, SalesReceiptData, Totals } from './types'

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0)

export const lineGross = (item: LineItem) => Math.round(item.quantity * item.unitPrice)
/** What the line contributes to the total: gross, less its discount, plus its tax. */
export const lineTotal = (item: LineItem) => lineGross(item) - (item.discount ?? 0) + (item.tax ?? 0)

type Computable = {
  items: LineItem[]
  discount?: number
  tax?: number
  charges?: Charge[]
  payments: Payment[]
  totals?: Partial<Totals>
}

/**
 * Totals for a receipt or invoice. Figures the ledger supplied win; anything missing is computed from the items.
 * Outstanding never goes below zero (an overpayment is a credit, shown elsewhere, not a negative balance).
 */
export function resolveTotals(doc: Computable): Totals {
  const given = doc.totals ?? {}
  const subtotal = given.subtotal ?? sum(doc.items.map(lineGross))
  const discount = given.discount ?? sum(doc.items.map((i) => i.discount ?? 0)) + (doc.discount ?? 0)
  const tax = given.tax ?? doc.tax ?? sum(doc.items.map((i) => i.tax ?? 0))
  const charges = given.charges ?? sum((doc.charges ?? []).map((c) => c.amount))
  const total = given.total ?? subtotal - discount + tax + charges
  const paid = given.paid ?? sum(doc.payments.map((p) => p.amount))
  const outstanding = given.outstanding ?? Math.max(0, total - paid)

  if (import.meta.env?.DEV) {
    const expected = subtotal - discount + tax + charges
    if (expected !== total) console.warn(`[qart-documents] total ${total} does not equal its parts ${expected}`)
  }
  return { subtotal, discount, tax, charges, total, paid, outstanding }
}

export type ReceiptState = 'paid' | 'partial' | 'unpaid'

export function receiptState(t: Totals): ReceiptState {
  if (t.outstanding <= 0 && t.paid > 0) return 'paid'
  if (t.paid > 0) return 'partial'
  return 'unpaid'
}

export function salesReceiptTotals(r: SalesReceiptData) {
  return resolveTotals(r)
}

/**
 * Invoice status: the invoicing system's own status wins. Otherwise draft, then paid, then overdue
 * (past the due date with money still owed, whether or not part has been paid), then partially paid, then unpaid.
 */
export function invoiceStatus(inv: InvoiceData, totals: Totals): InvoiceStatus {
  if (inv.status) return inv.status
  if (inv.isDraft) return 'draft'
  if (totals.outstanding <= 0 && totals.total > 0) return 'paid'
  const now = inv.asOf ? new Date(inv.asOf) : new Date()
  if (now > endOfDay(inv.dueAt)) return 'overdue'
  if (totals.paid > 0) return 'partially_paid'
  return 'unpaid'
}

function endOfDay(iso: string) {
  const d = new Date(iso)
  d.setUTCHours(23, 59, 59, 999)
  return d
}

export function daysBetween(fromIso: string, toIso: string) {
  return Math.round((new Date(toIso).getTime() - new Date(fromIso).getTime()) / 86_400_000)
}

export function billTotal(b: BillPaymentData) {
  return b.totalPaid ?? b.billAmount + (b.serviceCharge ?? 0) - (b.discount ?? 0)
}
