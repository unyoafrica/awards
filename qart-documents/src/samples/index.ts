/**
 * Preview content. Only the first sales receipt uses figures from the existing Qart receipt; everything listed under
 * `illustrative` is a placeholder made up to show the layout, and the preview says so beside each document.
 * Templates never import this file.
 */
import type { BillPaymentData, InvoiceData, InvoiceStatus, LineItem, SalesReceiptData } from '../model/types'

export type Sample<T> = { id: string; label: string; data: T; supplied: string[]; illustrative: string[] }

const naira = (n: number) => Math.round(n * 100) // NGN to kobo

/* ---------- Sales receipts ---------- */

export const salesReceipts: Sample<SalesReceiptData>[] = [
  {
    id: 'paid',
    label: 'Paid in full',
    supplied: [
      'Merchant: Emmanuel',
      'Receipt number: SR-2026-31E23F',
      'Customer: devEmma, emmaochonogor715@gmail.com',
      'Paid: 2026-12-14',
      'Item: "This is a sales receipt", NGN 1,000.00',
      'Subtotal NGN 1,000.00, VAT NGN 0.00, total NGN 1,000.00',
      'Applied payments NGN 1,000.00, outstanding NGN 0.00',
    ],
    illustrative: ['None. Rows the receipt has no data for (payment method, references, contacts) are left out.'],
    data: receipt(1000),
  },
  {
    id: 'partial',
    label: 'Partially paid',
    supplied: ['The same receipt: merchant, number, customer, date, item, subtotal, VAT and total'],
    illustrative: ['Applied payment of NGN 400.00, so NGN 600.00 is outstanding, to show the partial state'],
    data: receipt(400),
  },
]

/** The existing Qart receipt, with the amount applied so far as the only variable. */
function receipt(paid: number): SalesReceiptData {
  return {
    receiptNumber: 'SR-2026-31E23F',
    currency: 'NGN',
    issuedAt: '2026-12-14',
    merchant: { name: 'Emmanuel' },
    customer: { name: 'devEmma', email: 'emmaochonogor715@gmail.com' },
    items: [{ description: 'This is a sales receipt', quantity: 1, unitPrice: naira(1000) }],
    taxLabel: 'VAT',
    payments: [{ amount: naira(paid), paidAt: '2026-12-14' }],
    totals: {
      subtotal: naira(1000),
      tax: 0,
      total: naira(1000),
      paid: naira(paid),
      outstanding: naira(1000 - paid),
    },
  }
}

/* ---------- Invoices ---------- */

/*
 * Invoices use the data on the existing Qart receipt and nothing else: merchant Emmanuel, customer devEmma and
 * email, one item "This is a sales receipt" at NGN 1,000.00, VAT NGN 0.00, total NGN 1,000.00, dated 2026-12-14.
 * Fields the receipt does not have (merchant contacts, bank details, payment link, notes, terms) are left empty,
 * and the template leaves their rows and sections out.
 */
const receiptItem: LineItem = { description: 'This is a sales receipt', quantity: 1, unitPrice: naira(1000) }

function invoice(status: InvoiceStatus, paid: number, extra: Partial<InvoiceData> = {}): InvoiceData {
  return {
    invoiceNumber: 'INV-2026-31E23F',
    currency: 'NGN',
    issuedAt: '2026-12-14',
    dueAt: '2026-12-14',
    asOf: '2026-12-14T12:00:00Z',
    isDraft: status === 'draft',
    merchant: { name: 'Emmanuel' },
    customer: { name: 'devEmma', email: 'emmaochonogor715@gmail.com' },
    items: [receiptItem],
    taxLabel: 'VAT',
    payments: paid ? [{ amount: naira(paid), paidAt: '2026-12-14' }] : [],
    totals: {
      subtotal: naira(1000),
      tax: 0,
      total: naira(1000),
      paid: naira(paid),
      outstanding: naira(1000 - paid),
    },
    ...extra,
  }
}

const fromReceipt = [
  'Merchant: Emmanuel',
  'Customer: devEmma, emmaochonogor715@gmail.com',
  'Date: 2026-12-14',
  'Item: "This is a sales receipt", NGN 1,000.00',
  'Subtotal NGN 1,000.00, VAT NGN 0.00, total NGN 1,000.00',
]

const longItems: LineItem[] = Array.from({ length: 34 }, (_, i) => ({
  description: 'This is a sales receipt',
  detail: `Line ${i + 1}`,
  quantity: 1,
  unitPrice: naira(1000),
}))

export const invoices: Sample<InvoiceData>[] = [
  {
    id: 'paid',
    label: 'Paid',
    data: invoice('paid', 1000),
    supplied: [...fromReceipt, 'Applied payments NGN 1,000.00, outstanding NGN 0.00'],
    illustrative: ['Invoice number (INV-2026-31E23F)', 'Due date, set to the payment date'],
  },
  {
    id: 'unpaid',
    label: 'Unpaid',
    data: invoice('unpaid', 0),
    supplied: fromReceipt,
    illustrative: ['Invoice number', 'Due date', 'No payment applied yet, to show the unpaid state'],
  },
  {
    id: 'partially_paid',
    label: 'Partially paid',
    data: invoice('partially_paid', 400),
    supplied: fromReceipt,
    illustrative: ['Invoice number', 'Due date', 'Applied payment of NGN 400.00, to show the partial state'],
  },
  {
    id: 'overdue',
    label: 'Overdue',
    data: invoice('overdue', 0, { asOf: '2026-12-16T12:00:00Z' }),
    supplied: fromReceipt,
    illustrative: ['Invoice number', 'Due date', 'Viewed on 16 December 2026, two days after it fell due'],
  },
  {
    id: 'draft',
    label: 'Draft',
    data: invoice('draft', 0),
    supplied: fromReceipt,
    illustrative: ['Invoice number', 'Due date'],
  },
  {
    id: 'long',
    label: 'Multi-page (layout test)',
    data: invoice('unpaid', 0, {
      items: longItems,
      totals: { subtotal: naira(34000), tax: 0, total: naira(34000), paid: 0, outstanding: naira(34000) },
    }),
    supplied: fromReceipt,
    illustrative: [
      'The receipt line repeated 34 times, only to show the table header repeating on each printed page',
    ],
  },
]

/* ---------- Bill payments ---------- */

const bill = (b: Omit<BillPaymentData, 'currency' | 'status' | 'timeZone'>): BillPaymentData => ({
  currency: 'NGN',
  status: 'successful',
  ...b,
})

export const bills: Sample<BillPaymentData>[] = [
  {
    id: 'electricity',
    label: 'Electricity',
    data: bill({
      reference: 'QRT-BIL-5H2W8K4N7C',
      transactionId: '1102672612141811456021',
      paidAt: '2026-12-14T17:11:00Z',
      service: {
        category: 'electricity',
        provider: 'Ikeja Electric',
        customerName: 'Ochonogor Emmanuel',
        meterNumber: '45031298764',
        meterType: 'Prepaid',
        serviceAddress: '22 Allen Avenue, Ikeja, Lagos',
        units: '34.6 kWh',
      },
      billAmount: naira(10000),
      serviceCharge: naira(100),
      paymentMethod: 'wallet',
      fulfilment: { kind: 'token', value: '58210473926158304712', reference: 'IKEDC-TKN-77120934' },
    }),
  },
  {
    id: 'airtime',
    label: 'Airtime',
    data: bill({
      reference: 'QRT-BIL-3D9P1V6Y2E',
      paidAt: '2026-12-15T08:02:00Z',
      service: { category: 'airtime', provider: 'MTN', phone: '0803 555 0192' },
      billAmount: naira(2000),
      discount: naira(40),
      paymentMethod: 'card',
      paymentMethodDetail: 'Mastercard •••• 5521',
      fulfilment: { kind: 'topup', reference: 'MTN-VTU-441902877' },
    }),
  },
  {
    id: 'data',
    label: 'Data',
    data: bill({
      reference: 'QRT-BIL-8L4R2X7M5A',
      paidAt: '2026-12-15T12:40:00Z',
      service: {
        category: 'data',
        provider: 'Airtel',
        phone: '0802 444 7810',
        plan: 'Monthly bundle',
        volume: '10 GB',
        validity: '30 days',
      },
      billAmount: naira(3500),
      paymentMethod: 'wallet',
      fulfilment: { kind: 'topup', reference: 'AIR-DATA-90218835' },
    }),
  },
  {
    id: 'cable',
    label: 'Cable TV',
    data: bill({
      reference: 'QRT-BIL-6T1F9B3Q8W',
      paidAt: '2026-12-13T19:25:00Z',
      service: {
        category: 'cable',
        provider: 'DStv',
        customerName: 'Ochonogor Emmanuel',
        cardNumber: '7034 1188 2290',
        package: 'Compact Plus',
        duration: '1 month',
      },
      billAmount: naira(19800),
      serviceCharge: naira(100),
      paymentMethod: 'bank_transfer',
      paymentMethodDetail: 'GTBank',
      fulfilment: { kind: 'subscription', activeUntil: '2027-01-13T23:00:00Z', reference: 'DSTV-SUB-55018273' },
    }),
  },
  {
    id: 'internet',
    label: 'Internet',
    data: bill({
      reference: 'QRT-BIL-2C7J5H9U4G',
      paidAt: '2026-12-12T10:05:00Z',
      service: {
        category: 'internet',
        provider: 'Spectranet',
        customerName: 'Emmanuel Studio',
        accountId: 'SPN-0048213',
        plan: 'Unlimited Lite',
        period: '12 Dec 2026 to 11 Jan 2027',
      },
      billAmount: naira(18000),
      serviceCharge: naira(100),
      paymentMethod: 'card',
      paymentMethodDetail: 'Visa •••• 4242',
      fulfilment: { kind: 'subscription', activeUntil: '2027-01-11T22:59:00Z', reference: 'SPN-REN-30019284' },
    }),
  },
].map((s) => ({
  ...s,
  supplied: ['Field set for this bill category from the brief'],
  illustrative: ['Every value on this receipt: provider account, amounts, token or plan, references'],
}))
