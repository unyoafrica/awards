import { useState } from 'react'
import { QartLogo } from '../brand/QartLogo'
import { CopyValue, DetailList, MerchantMark, PartyBlock } from '../components/details'
import { DocFooter, QrCode } from '../components/footer'
import { ItemsTable } from '../components/ItemsTable'
import { DocumentShell, Section, type DocFormat } from '../components/layout'
import { Money } from '../components/Money'
import { StatusBadge, type Tone } from '../components/StatusBadge'
import { Summary } from '../components/Summary'
import type { IconName } from '../components/Icon'
import { formatAddress, formatDate } from '../model/format'
import { daysBetween, invoiceStatus, resolveTotals } from '../model/totals'
import type { InvoiceData, InvoiceStatus } from '../model/types'

const STATUS: Record<InvoiceStatus, { label: string; tone: Tone; icon: IconName }> = {
  draft: { label: 'Draft', tone: 'neutral', icon: 'draft' },
  unpaid: { label: 'Unpaid', tone: 'pending', icon: 'clock' },
  partially_paid: { label: 'Partially paid', tone: 'pending', icon: 'clock' },
  paid: { label: 'Paid', tone: 'success', icon: 'check' },
  overdue: { label: 'Overdue', tone: 'danger', icon: 'alert' },
}

/**
 * Merchant invoice, A4. The merchant is the issuer, so their identity leads; Qart signs the page and the footer.
 * The key-figure panel separates the two numbers people confuse: the invoice total and the amount still due.
 */
export function MerchantInvoice({
  data,
  format = 'standard',
  sample,
}: {
  data: InvoiceData
  format?: DocFormat
  sample?: boolean
}) {
  // "Now" is read once per mount, so a re-render cannot flip the status; records and PDFs should pass `asOf`.
  const [now] = useState(() => new Date().toISOString())
  const asOf = data.asOf ?? now
  const totals = resolveTotals(data)
  const status = invoiceStatus({ ...data, asOf }, totals)
  const s = STATUS[status]
  const tz = data.timeZone
  const m = data.merchant
  const overdueDays = status === 'overdue' ? Math.max(1, daysBetween(data.dueAt, asOf)) : 0
  const pay = data.payment ?? {}
  const hasPayInfo = !!(pay.methods?.length || pay.bankAccount || pay.link || pay.instructions)
  const paidPct = totals.total > 0 ? Math.min(100, Math.round((totals.paid / totals.total) * 100)) : 0

  const dueNote = {
    draft: 'Not yet sent. Amounts may change.',
    unpaid: `Due by ${formatDate(data.dueAt, tz)}`,
    partially_paid: `Balance due by ${formatDate(data.dueAt, tz)}`,
    paid: 'Paid in full. Nothing more to pay.',
    overdue: `${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} past due (${formatDate(data.dueAt, tz)})`,
  }[status]

  return (
    <DocumentShell kind="invoice" format={format} label={`Invoice ${data.invoiceNumber}`} sample={sample}>
      {status === 'draft' && (
        <p className="q-watermark" aria-hidden="true">
          Draft
        </p>
      )}
      <div className="q-inv-top">
        <QartLogo height={14} className="q-inv-top__logo" title="Qart" />
        <span>Invoice issued through Qart</span>
      </div>

      <header className="q-inv-head">
        <div className="q-inv-head__merchant">
          <MerchantMark name={m.name} logoUrl={m.logoUrl} />
          <div>
            <p className="q-inv-head__name">{m.name}</p>
            {[m.email, m.phone, m.website].filter(Boolean).length > 0 && (
              <p className="q-inv-head__line">{[m.email, m.phone, m.website].filter(Boolean).join(' · ')}</p>
            )}
            {m.address && <p className="q-inv-head__line">{formatAddress(m.address)}</p>}
          </div>
        </div>
        <div className="q-inv-head__id">
          <h1 className="q-inv-head__title">Invoice</h1>
          <p className="q-inv-head__number q-mono">{data.invoiceNumber}</p>
          <StatusBadge tone={s.tone} icon={s.icon}>
            {s.label}
          </StatusBadge>
        </div>
      </header>

      <div className="q-body">
        <div className="q-inv-key">
          <dl className="q-inv-key__dates">
            <div>
              <dt>Issue date</dt>
              <dd>{formatDate(data.issuedAt, tz)}</dd>
            </div>
            <div>
              <dt>Due date</dt>
              <dd className={status === 'overdue' ? 'q-text-danger' : undefined}>{formatDate(data.dueAt, tz)}</dd>
            </div>
            {pay.terms && (
              <div>
                <dt>Payment terms</dt>
                <dd>{pay.terms}</dd>
              </div>
            )}
          </dl>
          <div className={`q-due q-due--${status}`}>
            <p className="q-due__label">Amount due</p>
            <p className="q-due__amount">
              <Money amount={totals.outstanding} currency={data.currency} size="due" />
            </p>
            <p className="q-due__note">{dueNote}</p>
            <div className="q-due__progress" aria-hidden="true">
              <span style={{ width: `${paidPct}%` }} />
            </div>
            <p className="q-due__of">
              <Money amount={totals.paid} currency={data.currency} /> paid of{' '}
              <Money amount={totals.total} currency={data.currency} /> invoice total
            </p>
          </div>
        </div>

        <div className="q-parties">
          <PartyBlock title="Bill from" party={m} />
          <PartyBlock title="Bill to" party={data.customer} />
        </div>

        <Section title="Items">
          <ItemsTable items={data.items} currency={data.currency} variant="invoice" />
        </Section>

        <div className="q-inv-summary">
          <Summary
            totals={totals}
            currency={data.currency}
            taxLabel={data.taxLabel ?? 'VAT'}
            charges={data.charges}
            totalLabel="Invoice total"
            paidLabel="Amount paid"
            outstandingLabel="Amount due"
            emphasis="due"
          />
        </div>

        {hasPayInfo && status !== 'paid' && status !== 'draft' && (
          <Section title="How to pay" className="q-pay">
            <div className="q-pay__grid">
              <div>
                <DetailList
                  rows={[
                    !!pay.methods?.length && { label: 'Accepted', value: pay.methods.join(', ') },
                    pay.bankAccount && { label: 'Bank', value: pay.bankAccount.bankName },
                    pay.bankAccount && {
                      label: 'Account name',
                      value: pay.bankAccount.accountName,
                    },
                    pay.bankAccount && {
                      label: 'Account number',
                      value: pay.bankAccount.accountNumber,
                      mono: true,
                      copy: pay.bankAccount.accountNumber,
                    },
                    { label: 'Payment reference', value: data.invoiceNumber, mono: true },
                  ]}
                />
                {pay.instructions && <p className="q-pay__instructions">{pay.instructions}</p>}
              </div>
              {pay.link && (
                <div className="q-pay__link">
                  <QrCode value={pay.link} size={96} label={`QR code to pay online at ${pay.link}`} />
                  <div>
                    <p className="q-pay__link-title">Pay online</p>
                    <p className="q-pay__link-body">Scan to pay by card, transfer or USSD on a secure Qart page.</p>
                    <a className="q-pay__url q-break" href={pay.link}>
                      <CopyValue text={pay.link} label="Copy link" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </Section>
        )}

        {data.payments.length > 0 && (
          <Section title="Payments received">
            <DetailList
              rows={data.payments.map((p) => ({
                label: `${formatDate(p.paidAt, tz)}${p.reference ? ` · ${p.reference}` : ''}`,
                value: <Money amount={p.amount} currency={data.currency} />,
              }))}
            />
          </Section>
        )}

        {(data.notes || data.termsAndConditions) && (
          <div className="q-inv-notes">
            {data.notes && (
              <Section title="Notes">
                <p className="q-prose">{data.notes}</p>
              </Section>
            )}
            {data.termsAndConditions && (
              <Section title="Terms and conditions">
                <p className="q-prose">{data.termsAndConditions}</p>
              </Section>
            )}
          </div>
        )}

        <DocFooter
          thanks={`Thank you for your business. ${m.name} appreciates you.`}
          merchantName={m.name}
          merchantContacts={[m.email, m.phone]}
          merchantHeading="Questions about this invoice"
        />
      </div>
    </DocumentShell>
  )
}
