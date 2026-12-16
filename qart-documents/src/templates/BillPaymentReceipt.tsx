import { CopyValue, DetailList } from '../components/details'
import { DocFooter, Verification } from '../components/footer'
import { Icon } from '../components/Icon'
import { DocumentShell, ReceiptHeader, Section, type DocFormat } from '../components/layout'
import { Money } from '../components/Money'
import { StatusBadge } from '../components/StatusBadge'
import { formatDateTime, formatMethod, groupDigits } from '../model/format'
import { billTotal } from '../model/totals'
import type { BillPaymentData } from '../model/types'
import { CATEGORY_LABEL, fulfilmentSummary, serviceRows } from './billServices'

const STATE = {
  successful: { tone: 'success', icon: 'check', heading: 'Payment successful', badge: 'Successful' },
  pending: { tone: 'pending', icon: 'clock', heading: 'Payment processing', badge: 'Pending' },
  failed: { tone: 'danger', icon: 'cross', heading: 'Payment failed', badge: 'Failed' },
} as const

/**
 * Bill payment receipt. Unlike a sales receipt there is no merchant and no basket: the customer paid a provider
 * through Qart. So the order is: what was paid and to whom → what the customer received (token, PIN, active plan),
 * set large and copyable → the service account it went to → the charges → the references support will ask for.
 */
export function BillPaymentReceipt({
  data,
  format = 'standard',
  sample,
}: {
  data: BillPaymentData
  format?: DocFormat
  sample?: boolean
}) {
  const s = data.service
  const f = data.fulfilment
  const st = STATE[data.status]
  const total = billTotal(data)
  const tz = data.timeZone
  const category = s.category === 'other' ? s.label : CATEGORY_LABEL[s.category]
  const secret = f && (f.kind === 'token' || f.kind === 'pin') ? f : undefined
  // On success the badge says what the customer now has, rather than repeating "successful".
  const delivered = !f
    ? 'Paid'
    : f.kind === 'token'
      ? 'Token issued'
      : f.kind === 'pin'
        ? 'PIN issued'
        : f.kind === 'subscription'
          ? 'Subscription active'
          : s.category === 'data'
            ? 'Data delivered'
            : 'Airtime delivered'
  const badge = data.status === 'successful' ? delivered : st.badge

  return (
    <DocumentShell kind="receipt" format={format} label={`Bill payment receipt ${data.reference}`} sample={sample}>
      <ReceiptHeader title="Bill payment receipt" numberLabel="Transaction reference" number={data.reference} />

      <div className="q-body">
        <section className={`q-confirm q-confirm--${st.tone}`} aria-label="Payment confirmation">
          <div className="q-confirm__status">
            <span className="q-confirm__icon">
              <Icon name={st.icon} size={22} />
            </span>
            <p className="q-confirm__heading">{st.heading}</p>
            <StatusBadge tone={st.tone}>{badge}</StatusBadge>
          </div>
          <p className="q-confirm__label">Amount paid</p>
          <p className="q-confirm__amount">
            <Money amount={total} currency={data.currency} size="hero" />
          </p>
          <p className="q-confirm__sub">{formatDateTime(data.paidAt, tz)}</p>
          <p className="q-confirm__merchant">
            <span className="q-provider">{s.provider}</span>
            <span className="q-dot" aria-hidden="true">
              ·
            </span>
            {category}
          </p>
        </section>

        {data.status === 'successful' && f && (
          <section className="q-fulfil" aria-label="What you received">
            <p className="q-fulfil__summary">{fulfilmentSummary(s, f, tz)}</p>
            {secret && (
              <div className="q-fulfil__secret">
                <p className="q-eyebrow">{secret.label ?? (secret.kind === 'token' ? 'Electricity token' : 'Recharge PIN')}</p>
                <CopyValue text={secret.value.replace(/\s+/g, '')} label={secret.kind === 'token' ? 'Copy token' : 'Copy PIN'}>
                  <span className="q-fulfil__value">{groupDigits(secret.value)}</span>
                </CopyValue>
                {secret.kind === 'pin' && secret.serial && <p className="q-fulfil__serial">Serial {secret.serial}</p>}
              </div>
            )}
          </section>
        )}

        <Section title={`${category} details`}>
          <DetailList rows={serviceRows(s)} />
        </Section>

        <Section title="Payment breakdown">
          <DetailList
            className="q-details--money"
            rows={[
              { label: 'Bill amount', value: <Money amount={data.billAmount} currency={data.currency} /> },
              data.serviceCharge !== undefined && {
                label: 'Service charge',
                value: <Money amount={data.serviceCharge} currency={data.currency} />,
              },
              !!data.discount && {
                label: 'Discount',
                value: <Money amount={data.discount} currency={data.currency} signed />,
              },
            ]}
          />
          <div className="q-total-bar">
            <span>Total paid</span>
            <Money amount={total} currency={data.currency} />
          </div>
        </Section>

        <Section title="Transaction details">
          <DetailList
            rows={[
              { label: 'Transaction reference', value: data.reference, mono: true, copy: data.reference },
              data.transactionId && { label: 'Transaction ID', value: data.transactionId, mono: true },
              f && { label: 'Fulfilment reference', value: f.reference, mono: true, copy: f.reference },
              { label: 'Payment date', value: formatDateTime(data.paidAt, tz) },
              { label: 'Payment method', value: formatMethod(data.paymentMethod, data.paymentMethodDetail) },
              data.paidBy && { label: 'Paid by', value: data.paidBy },
              { label: 'Status', value: st.badge },
            ]}
          />
        </Section>

        <DocFooter thanks="Thank you for paying with Qart.">
          <Verification reference={data.reference} compact={format === 'compact'} />
        </DocFooter>
      </div>
    </DocumentShell>
  )
}
