/**
 * The data contract for Qart transaction documents. Templates render exactly what they are given:
 * every value here comes from the transaction record, never from the template.
 *
 * Money is always in minor units (kobo for NGN) as integers, so totals never pick up floating-point drift.
 * Dates are ISO 8601 strings; they are formatted in the merchant's time zone (Africa/Lagos by default).
 */

export type CurrencyCode = string // ISO 4217, e.g. 'NGN'
export type Minor = number // integer amount in the currency's minor unit
export type ISODate = string

export type Address = {
  line1: string
  line2?: string
  city?: string
  state?: string
  country?: string
}

export type Merchant = {
  name: string
  logoUrl?: string
  email?: string
  phone?: string
  website?: string
  address?: Address
  /** Tax or company registration shown on invoices, e.g. "TIN 12345678-0001". */
  taxId?: string
}

export type Customer = {
  name: string
  email?: string
  phone?: string
  company?: string
  address?: Address
}

export type LineItem = {
  description: string
  /** Optional second line: SKU, variant, service period. */
  detail?: string
  quantity: number
  unitPrice: Minor
  /** Discount on this line, as an amount. */
  discount?: Minor
  /** Tax on this line, as an amount, and the rate it was charged at for display. */
  tax?: Minor
  taxRate?: number // percent, e.g. 7.5
}

/** A charge added after the items: delivery, packaging, service fee. */
export type Charge = { label: string; amount: Minor }

export type PaymentMethod =
  | 'card'
  | 'bank_transfer'
  | 'ussd'
  | 'wallet'
  | 'cash'
  | 'pos'
  | 'payment_link'
  | (string & {})

export type Payment = {
  amount: Minor
  /** Unknown on older records; the row is then left out rather than guessed. */
  method?: PaymentMethod
  /** e.g. "Visa •••• 4242", "GTBank transfer" */
  methodDetail?: string
  paidAt: ISODate
  reference?: string
  transactionId?: string
}

/**
 * Totals as the transaction system computed them. When the record carries them, documents print these
 * figures as-is, so a receipt can never disagree with the ledger. Missing figures are computed from the items.
 */
export type Totals = {
  subtotal: Minor
  discount: Minor
  tax: Minor
  charges: Minor
  total: Minor
  paid: Minor
  outstanding: Minor
}

/* ---------- Sales receipt ---------- */

export type SalesReceiptData = {
  receiptNumber: string
  currency: CurrencyCode
  issuedAt: ISODate
  merchant: Merchant
  customer: Customer
  items: LineItem[]
  /** Order-level discount on top of line discounts. */
  discount?: Minor
  /** Tax label and rate for the summary row, e.g. VAT at 7.5%. */
  taxLabel?: string
  taxRate?: number
  tax?: Minor
  charges?: Charge[]
  /** "Applied payments" on the original receipt. */
  payments: Payment[]
  /** Figures from the ledger, when the record has them. */
  totals?: Partial<Totals>
  note?: string
  timeZone?: string
}

/* ---------- Merchant invoice ---------- */

export type InvoiceStatus = 'draft' | 'unpaid' | 'partially_paid' | 'paid' | 'overdue'

export type BankAccount = { bankName: string; accountName: string; accountNumber: string }

export type InvoiceData = {
  invoiceNumber: string
  currency: CurrencyCode
  issuedAt: ISODate
  dueAt: ISODate
  /** Status from the invoicing system. When absent it is derived from the amounts and due date. */
  status?: InvoiceStatus
  isDraft?: boolean
  merchant: Merchant
  customer: Customer
  items: LineItem[]
  discount?: Minor
  taxLabel?: string
  charges?: Charge[]
  payments: Payment[]
  totals?: Partial<Totals>
  /** How to pay. Every part is optional; the "How to pay" section only appears when the record has some of it. */
  payment?: {
    methods?: string[]
    bankAccount?: BankAccount
    /** Hosted Qart payment page for this invoice. */
    link?: string
    instructions?: string
    terms?: string // e.g. "Net 14"
  }
  notes?: string
  termsAndConditions?: string
  /** Reference date for "overdue"; defaults to now. Lets previews and PDFs render deterministically. */
  asOf?: ISODate
  timeZone?: string
}

/* ---------- Bill payment receipt ---------- */

export type BillStatus = 'successful' | 'pending' | 'failed'

export type BillService =
  | {
      category: 'electricity'
      provider: string
      customerName?: string
      meterNumber: string
      meterType?: 'Prepaid' | 'Postpaid' | (string & {})
      serviceAddress?: string
      units?: string // e.g. "34.6 kWh"
    }
  | { category: 'airtime'; provider: string; phone: string }
  | {
      category: 'data'
      provider: string
      phone: string
      plan: string
      volume: string
      validity: string
    }
  | {
      category: 'cable'
      provider: string
      cardNumber: string
      customerName?: string
      package: string
      duration: string
    }
  | {
      category: 'internet'
      provider: string
      accountId: string
      customerName?: string
      plan: string
      period: string
    }
  | {
      category: 'other'
      provider: string
      /** Human name of the bill, e.g. "Water rate", "School fees". */
      label: string
      fields: { label: string; value: string }[]
    }

export type BillCategory = BillService['category']

/** What the provider sent back once the bill was settled. */
export type Fulfilment =
  | { kind: 'token'; label?: string; value: string; reference: string }
  | { kind: 'pin'; label?: string; value: string; serial?: string; reference: string }
  | { kind: 'subscription'; activeUntil?: ISODate; reference: string }
  | { kind: 'topup'; reference: string }

export type BillPaymentData = {
  reference: string
  transactionId?: string
  currency: CurrencyCode
  paidAt: ISODate
  status: BillStatus
  service: BillService
  billAmount: Minor
  serviceCharge?: Minor
  discount?: Minor
  /** Total debited, from the ledger. Computed when absent. */
  totalPaid?: Minor
  paymentMethod: PaymentMethod
  paymentMethodDetail?: string
  fulfilment?: Fulfilment
  /** Name on the Qart account that paid, when it differs from the service's customer. */
  paidBy?: string
  timeZone?: string
}
