import { DetailList, PartyBlock } from '../components/details'
import { DocFooter, Verification } from '../components/footer'
import { Icon } from '../components/Icon'
import { ItemsTable } from '../components/ItemsTable'
import { DocumentShell, ReceiptHeader, Section, type DocFormat } from '../components/layout'
import { Money } from '../components/Money'
import { StatusBadge } from '../components/StatusBadge'
import { Summary } from '../components/Summary'
import { formatDateTime, formatMethod } from '../model/format'
import { receiptState, resolveTotals } from '../model/totals'
import type { SalesReceiptData } from '../model/types'

/**
 * Sales receipt. Reading order, top to bottom:
 *   header (Qart, document type, receipt number) → payment confirmation with the amount received →
 *   who it is from and to → what was bought → how the total adds up and what is settled →
 *   transaction details → thank-you, contacts and verification.
 * Every figure comes from `data`; the template only lays it out.
 */
export function SalesReceipt({
  data,
  format = 'standard',
  sample,
}: {
  data: SalesReceiptData
  format?: DocFormat
  sample?: boolean
}) {
  const totals = resolveTotals(data)
  const state = receiptState(totals)
  const tz = data.timeZone
  const latest = data.payments.at(-1)
  const m = data.merchant

  const confirmation = {
    paid: { tone: 'success', icon: 'check', heading: 'Payment successful', badge: 'Paid in full' },
    partial: { tone: 'pending', icon: 'clock', heading: 'Part payment received', badge: 'Partially paid' },
    unpaid: { tone: 'neutral', icon: 'clock', heading: 'Awaiting payment', badge: 'Unpaid' },
  } as const
  const c = confirmation[state]

  return (
    <DocumentShell kind="receipt" format={format} label={`Sales receipt ${data.receiptNumber}`} sample={sample}>
      <ReceiptHeader title="Sales receipt" numberLabel="Receipt number" number={data.receiptNumber} />

      <div className="q-body">
        <section className={`q-confirm q-confirm--${c.tone}`} aria-label="Payment confirmation">
          <div className="q-confirm__status">
            <span className="q-confirm__icon">
              <Icon name={c.icon} size={22} />
            </span>
            <p className="q-confirm__heading">{c.heading}</p>
            <StatusBadge tone={c.tone}>{c.badge}</StatusBadge>
          </div>
          <p className="q-confirm__label">Amount received</p>
          <p className="q-confirm__amount">
            <Money amount={totals.paid} currency={data.currency} size="hero" />
          </p>
          {state === 'partial' ? (
            <p className="q-confirm__sub">
              <strong>
                <Money amount={totals.outstanding} currency={data.currency} />
              </strong>{' '}
              of <Money amount={totals.total} currency={data.currency} /> still to pay
            </p>
          ) : (
            <p className="q-confirm__sub">{formatDateTime(latest?.paidAt ?? data.issuedAt, tz)}</p>
          )}
          <p className="q-confirm__merchant">
            Paid to <strong>{m.name}</strong>
          </p>
        </section>

        <div className="q-parties">
          <PartyBlock title="From" party={m} />
          <PartyBlock title="Billed to" party={data.customer} />
        </div>

        <Section title="Items">
          <ItemsTable items={data.items} currency={data.currency} />
        </Section>

        <Summary
          totals={totals}
          currency={data.currency}
          taxLabel={data.taxLabel ?? 'VAT'}
          taxRate={data.taxRate}
          charges={data.charges}
        />

        <Section title="Transaction details">
          <DetailList
            rows={[
              { label: 'Receipt number', value: data.receiptNumber, mono: true, copy: data.receiptNumber },
              { label: 'Payment date', value: formatDateTime(latest?.paidAt ?? data.issuedAt, tz) },
              { label: 'Payment method', value: formatMethod(latest?.method, latest?.methodDetail) },
              latest?.reference && {
                label: 'Transaction reference',
                value: latest.reference,
                mono: true,
                copy: latest.reference,
              },
              latest?.transactionId && { label: 'Transaction ID', value: latest.transactionId, mono: true },
              data.payments.length > 1 && { label: 'Payments applied', value: `${data.payments.length} payments` },
              { label: 'Status', value: c.badge },
            ]}
          />
        </Section>

        {data.note && <p className="q-note">{data.note}</p>}

        <DocFooter
          thanks={`Thank you for shopping with ${m.name}.`}
          merchantName={m.name}
          merchantContacts={[m.email, m.phone]}
        >
          <Verification reference={data.receiptNumber} compact={format === 'compact'} />
        </DocFooter>
      </div>
    </DocumentShell>
  )
}
