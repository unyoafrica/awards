import qrcode from 'qrcode-generator'
import { useMemo, type ReactNode } from 'react'
import { QartLogo } from '../brand/QartLogo'
import { qart } from '../brand/qart'
import { Icon } from './Icon'

/** A QR code drawn as one SVG path: crisp at any print resolution, no canvas, no network. */
export function QrCode({ value, size = 88, label }: { value: string; size?: number; label: string }) {
  const { d, n } = useMemo(() => {
    const qr = qrcode(0, 'M')
    qr.addData(value)
    qr.make()
    const count = qr.getModuleCount()
    let path = ''
    for (let r = 0; r < count; r++)
      for (let c = 0; c < count; c++) if (qr.isDark(r, c)) path += `M${c} ${r}h1v1h-1z`
    return { d: path, n: count }
  }, [value])
  const quiet = 2
  return (
    <svg
      className="q-qr"
      width={size}
      height={size}
      viewBox={`${-quiet} ${-quiet} ${n + quiet * 2} ${n + quiet * 2}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      <rect x={-quiet} y={-quiet} width={n + quiet * 2} height={n + quiet * 2} fill="#fff" />
      <path d={d} fill="currentColor" />
    </svg>
  )
}

/**
 * "Scan to verify": the QR and the reference it encodes, so the check also works by typing.
 * Renders nothing while `qart.verifyUrl` is unset.
 */
export function Verification({ reference, compact }: { reference: string; compact?: boolean }) {
  if (!qart.verifyUrl) return null
  const url = qart.verifyUrl(reference)
  return (
    <div className="q-verify">
      <QrCode value={url} size={compact ? 72 : 84} label={`QR code linking to ${url}`} />
      <div className="q-verify__text">
        <p className="q-verify__title">
          <Icon name="shield" size={16} /> Verify this document
        </p>
        <p className="q-verify__body">
          Scan the code, or go to <span className="q-nowrap">{qart.website}/verify</span> and enter{' '}
          <span className="q-mono q-break">{reference}</span>.
        </p>
      </div>
    </div>
  )
}

/**
 * The foot of every document: a short thank-you, then the merchant's contacts and Qart's, then the Qart signature.
 * The merchant column is optional (bill payments are between the customer and Qart).
 */
export function DocFooter({
  thanks,
  merchantName,
  merchantContacts = [],
  merchantHeading = 'Questions about your order',
  children,
}: {
  thanks: string
  merchantName?: string
  merchantContacts?: (string | undefined)[]
  merchantHeading?: string
  children?: ReactNode
}) {
  const contacts = merchantContacts.filter(Boolean) as string[]
  return (
    <footer className="q-foot">
      <p className="q-foot__thanks">{thanks}</p>
      {children}
      <div className="q-foot__contacts">
        {merchantName && contacts.length > 0 && (
          <div>
            <h3 className="q-eyebrow">{merchantHeading}</h3>
            <p>{merchantName}</p>
            {contacts.map((c) => (
              <p key={c}>{c}</p>
            ))}
          </div>
        )}
        <div>
          <h3 className="q-eyebrow">Qart support</h3>
          <p>{qart.supportEmail}</p>
          <p>{qart.website}</p>
        </div>
      </div>
      <div className="q-foot__sign">
        <span className="q-foot__powered">
          Powered by <QartLogo height={11} className="q-foot__logo" />
        </span>
        <span className="q-foot__legal">
          Qart is commerce infrastructure for businesses. {qart.address}.
        </span>
      </div>
    </footer>
  )
}
