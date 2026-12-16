/**
 * Public entry for the Qart document system. Import the templates and the styles; feed them transaction data.
 *
 *   import '@qart/documents/styles'            // fonts.css, tokens.css, documents.css
 *   import { SalesReceipt } from '@qart/documents'
 *   <SalesReceipt data={receipt} />             // or renderToStaticMarkup(...) on the server for PDF and email
 */
export { SalesReceipt } from './templates/SalesReceipt'
export { MerchantInvoice } from './templates/MerchantInvoice'
export { BillPaymentReceipt } from './templates/BillPaymentReceipt'

export { DocumentShell, ReceiptHeader, Section } from './components/layout'
export { DetailList, CopyValue, PartyBlock, MerchantMark } from './components/details'
export { ItemsTable } from './components/ItemsTable'
export { Summary } from './components/Summary'
export { Money } from './components/Money'
export { StatusBadge } from './components/StatusBadge'
export { DocFooter, Verification, QrCode } from './components/footer'
export { QartLogo } from './brand/QartLogo'
export { QartBasket } from './brand/QartBasket'
export { qart } from './brand/qart'

export * from './model/types'
export { resolveTotals, receiptState, invoiceStatus, billTotal, lineTotal } from './model/totals'
export { formatMoney, formatDate, formatDateTime } from './model/format'
export { fromLegacySalesReceipt, type LegacySalesReceipt } from './model/legacy'
