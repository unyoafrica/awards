import { useState, type ReactNode } from 'react'
import { formatAddress } from '../model/format'
import type { Customer, Merchant } from '../model/types'
import { Icon } from './Icon'

export type Detail = {
  label: string
  value: ReactNode
  /** Plain text to copy; when set, the row gets a copy button on screen. */
  copy?: string
  /** Set in a fixed-width face, for references and IDs that people read back character by character. */
  mono?: boolean
}

/** A row, or a falsy placeholder for an optional field that is absent (so callers can write `x && {...}`). */
export type MaybeDetail = Detail | false | null | undefined | ''

/**
 * Label and value rows, the core pattern of a financial document: labels left in muted ink,
 * values right in full ink, a hairline between rows. Empty values are dropped, never printed as blanks.
 */
export function DetailList({ rows, className = '' }: { rows: MaybeDetail[]; className?: string }) {
  const visible = rows.filter((r): r is Detail => !!r && r.value !== undefined && r.value !== null && r.value !== '')
  return (
    <dl className={`q-details ${className}`}>
      {visible.map((r, i) => (
        <div className="q-details__row" key={`${i}-${r.label}`}>
          <dt>{r.label}</dt>
          <dd className={r.mono ? 'q-mono' : undefined}>
            {r.copy ? <CopyValue text={r.copy}>{r.value}</CopyValue> : r.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** A value with a copy button beside it. The button is screen-only; print and PDF show just the value. */
export function CopyValue({ text, children, label = 'Copy' }: { text: string; children?: ReactNode; label?: string }) {
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      /* Clipboard blocked (insecure context or permissions): the value stays selectable by hand. */
    }
  }
  return (
    <span className="q-copy">
      <span className="q-copy__value">{children ?? text}</span>
      <button type="button" className="q-copy__btn q-screen-only" onClick={copy} aria-label={`${label}: ${text}`}>
        <Icon name={copied ? 'check' : 'copy'} size={14} />
        <span aria-live="polite">{copied ? 'Copied' : label}</span>
      </button>
    </span>
  )
}

/** Who a document is from or to. Missing contact lines are skipped, so a name alone still lays out cleanly. */
export function PartyBlock({ title, party }: { title: string; party: Merchant | Customer }) {
  const address = formatAddress(party.address)
  const company = 'company' in party ? party.company : undefined
  const taxId = 'taxId' in party ? party.taxId : undefined
  return (
    <div className="q-party">
      <h3 className="q-eyebrow">{title}</h3>
      <p className="q-party__name">{party.name}</p>
      {company && <p className="q-party__line">{company}</p>}
      {party.email && <p className="q-party__line">{party.email}</p>}
      {party.phone && <p className="q-party__line">{party.phone}</p>}
      {address && <p className="q-party__line">{address}</p>}
      {taxId && <p className="q-party__line">{taxId}</p>}
    </div>
  )
}

/** Merchant initials in a rounded tile, used when the merchant has not uploaded a logo. */
export function MerchantMark({ name, logoUrl, size = 44 }: { name: string; logoUrl?: string; size?: number }) {
  if (logoUrl) return <img className="q-mark" src={logoUrl} alt="" width={size} height={size} />
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('')
  return (
    <span className="q-mark" style={{ width: size, height: size }} aria-hidden="true">
      {initials}
    </span>
  )
}
