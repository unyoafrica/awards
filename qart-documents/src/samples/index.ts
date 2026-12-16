/**
 * Preview content. Only the first sales receipt uses figures from the existing Qart receipt; everything listed under
 * `illustrative` is a placeholder made up to show the layout, and the preview says so beside each document.
 * Templates never import this file.
 */
import type { BillPaymentData, InvoiceData, InvoiceStatus, LineItem, SalesReceiptData } from '../model/types'

export type Sample<T> = { id: string; label: string; data: T; supplied: string[]; illustrative: string[] }

const naira = (n: number) => Math.round(n * 100) // NGN to kobo

const merchant = {
  name: 'Emmanuel',
  email: 'orders@emmanuel.example',
  phone: '+234 801 234 5678',
  address: { line1: '14 Adeola Odeku Street', city: 'Victoria Island', state: 'Lagos', country: 'Nigeria' },
}

/* ---------- Sales receipts ---------- */

export const salesReceipts: Sample<SalesReceiptData>[] = [
  {
    id: 'paid',
    label: 'Paid in full',
    supplied: [
      'Merchant: Emmanuel',
      'Receipt number: SR-2026-31E23F',
      'Customer: devEmma, emmaochonogor715@gmail.com',
      'Payment date: 14 December 2026',
      'Item: "This is a sales receipt", NGN 1,000.00',
      'Subtotal NGN 1,000.00, VAT NGN 0.00, total NGN 1,000.00',
      'Applied payments NGN 1,000.00, outstanding NGN 0.00',
    ],
    illustrative: [
      'Merchant email, phone and address',
      'Time of payment (11:43 AM)',
      'Payment method (card) and its detail',
      'Transaction reference and transaction ID',
    ],
    data: {
      receiptNumber: 'SR-2026-31E23F',
      currency: 'NGN',
      issuedAt: '2026-12-14T10:43:00Z',
      merchant,
      customer: { name: 'devEmma', email: 'emmaochonogor715@gmail.com' },
      items: [{ description: 'This is a sales receipt', quantity: 1, unitPrice: naira(1000) }],
      taxLabel: 'VAT',
      payments: [
        {
          amount: naira(1000),
          method: 'card',
          methodDetail: 'Verve •••• 0418',
          paidAt: '2026-12-14T10:43:00Z',
          reference: 'QRT-PAY-7F3K2M9X1D',
          transactionId: '0902672608091043346460',
        },
      ],
      totals: {
        subtotal: naira(1000),
        tax: 0,
        total: naira(1000),
        paid: naira(1000),
        outstanding: 0,
      },
    },
  },
  {
    id: 'partial',
    label: 'Partially paid',
    supplied: ['Layout and field set of the existing receipt'],
    illustrative: ['Every value on this receipt: items, prices, delivery fee, discount, payment and balance'],
    data: {
      receiptNumber: 'SR-2026-48B71C',
      currency: 'NGN',
      issuedAt: '2026-12-15T15:20:00Z',
      merchant,
      customer: { name: 'Adaeze Okafor', email: 'adaeze@example.com', phone: '+234 803 555 0192' },
      items: [
        { description: 'Ankara wrap dress', detail: 'Size 12 · Indigo', quantity: 2, unitPrice: naira(18500) },
        { description: 'Beaded clutch', quantity: 1, unitPrice: naira(9500) },
        { description: 'Gift wrapping', quantity: 1, unitPrice: naira(1500) },
      ],
      discount: naira(2000),
      taxLabel: 'VAT',
      taxRate: 7.5,
      tax: naira(3450),
      charges: [{ label: 'Delivery fee', amount: naira(2500) }],
      payments: [
        {
          amount: naira(25000),
          method: 'bank_transfer',
          methodDetail: 'Zenith Bank',
          paidAt: '2026-12-15T15:20:00Z',
          reference: 'QRT-PAY-2B8N4Q6T0R',
          transactionId: '0902672612151520118830',
        },
      ],
    },
  },
]

/* ---------- Invoices ---------- */

const invoiceItems: LineItem[] = [
  {
    description: 'Brand identity design',
    detail: 'Logo, colour palette and typography',
    quantity: 1,
    unitPrice: naira(350000),
    tax: naira(26250),
    taxRate: 7.5,
  },
  {
    description: 'Storefront setup on Qart',
    detail: 'Catalogue of up to 50 products',
    quantity: 1,
    unitPrice: naira(120000),
    discount: naira(20000),
    tax: naira(7500),
    taxRate: 7.5,
  },
  {
    description: 'Product photography',
    detail: 'Per product, white background',
    quantity: 24,
    unitPrice: naira(4500),
    tax: naira(8100),
    taxRate: 7.5,
  },
]

function invoice(status: InvoiceStatus, paid: number, extra: Partial<InvoiceData> = {}): InvoiceData {
  return {
    invoiceNumber: 'INV-2026-0042',
    currency: 'NGN',
    issuedAt: '2026-12-01T09:00:00Z',
    dueAt: '2026-12-15T09:00:00Z',
    asOf: '2026-12-10T12:00:00Z',
    isDraft: status === 'draft',
    merchant: { ...merchant, website: 'emmanuel.useqart.shop', taxId: 'TIN 23456789-0001' },
    customer: {
      name: 'Tolu Bakare',
      company: 'Bakare Foods Ltd',
      email: 'accounts@bakarefoods.example',
      phone: '+234 809 111 2233',
      address: { line1: '7 Aba Road', city: 'Port Harcourt', state: 'Rivers', country: 'Nigeria' },
    },
    items: invoiceItems,
    taxLabel: 'VAT',
    charges: [{ label: 'Travel for photo shoot', amount: naira(15000) }],
    payments: paid
      ? [{ amount: naira(paid), method: 'bank_transfer', paidAt: '2026-12-05T11:00:00Z', reference: 'TRF-88213904' }]
      : [],
    payment: {
      methods: ['Bank transfer', 'Card', 'USSD'],
      bankAccount: { bankName: 'Providus Bank', accountName: 'Emmanuel / Qart', accountNumber: '9912 345 678' },
      link: 'https://pay.useqart.shop/i/INV-2026-0042',
      instructions: 'Use the invoice number as your transfer narration so the payment is matched automatically.',
      terms: 'Net 14',
    },
    notes: 'Final files are delivered within 3 working days of full payment.',
    termsAndConditions:
      'Work beyond the agreed scope is billed separately. Payments are non-refundable once delivery has started. Late balances may attract a 2% monthly charge.',
    ...extra,
  }
}

const longItems: LineItem[] = Array.from({ length: 34 }, (_, i) => ({
  description: `${['Jollof rice tray', 'Fried plantain tray', 'Small chops pack', 'Chapman (litre)', 'Moi moi (wrap)', 'Peppered chicken'][i % 6]}`,
  detail: `Event order line ${i + 1}`,
  quantity: (i % 4) + 1,
  unitPrice: naira(2500 + (i % 6) * 1500),
  tax: Math.round(((i % 4) + 1) * naira(2500 + (i % 6) * 1500) * 0.075),
  taxRate: 7.5,
}))

export const invoices: Sample<InvoiceData>[] = [
  { id: 'unpaid', label: 'Unpaid', data: invoice('unpaid', 0) },
  { id: 'partially_paid', label: 'Partially paid', data: invoice('partially_paid', 300000) },
  { id: 'paid', label: 'Paid', data: invoice('paid', 614850) },
  {
    id: 'overdue',
    label: 'Overdue',
    data: invoice('overdue', 200000, { asOf: '2026-12-16T12:00:00Z', dueAt: '2026-12-09T09:00:00Z' }),
  },
  { id: 'draft', label: 'Draft', data: invoice('draft', 0) },
  {
    id: 'long',
    label: 'Multi-page',
    data: invoice('unpaid', 0, { invoiceNumber: 'INV-2026-0057', items: longItems, charges: [] }),
  },
].map((s) => ({
  ...s,
  supplied: ['Field set from the brief'],
  illustrative: ['Every value on this invoice: merchant contacts, customer, items, bank account, payment link, notes'],
}))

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
