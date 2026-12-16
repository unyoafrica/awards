import type { ReactNode } from 'react'
import { QartBasket } from '../brand/QartBasket'
import { QartLogo } from '../brand/QartLogo'

export type DocFormat = 'standard' | 'compact'

/**
 * The page every document sits on. `kind` sets width and page size (receipt: slip width; invoice: A4),
 * `format="compact"` turns it into an 80 mm thermal slip with no filled areas.
 * `sample` adds a strip saying the content is illustrative; previews set it, production never should.
 */
export function DocumentShell({
  kind,
  format = 'standard',
  label,
  sample,
  children,
}: {
  kind: 'receipt' | 'invoice'
  format?: DocFormat
  label: string
  sample?: boolean
  children: ReactNode
}) {
  return (
    <article className={`q-doc q-doc--${kind} q-doc--${format}`} aria-label={label}>
      {sample && (
        <p className="q-sample" role="note">
          Sample document. Values marked illustrative in the preview are placeholders, not a real transaction.
        </p>
      )}
      {children}
    </article>
  )
}

/**
 * Receipt header: Qart Yellow wordmark on Dark Green (an approved pairing), the document type and number,
 * and the Qart Basket in Qart Green along its foot. Compact (thermal) slips get a plain, ink-only version.
 */
export function ReceiptHeader({ title, numberLabel, number }: { title: string; numberLabel: string; number: string }) {
  return (
    <header className="q-band">
      <div className="q-band__row">
        <QartLogo height={22} className="q-band__logo" />
        <div className="q-band__id">
          <h1 className="q-band__title">{title}</h1>
          <p className="q-band__number">
            <span className="q-visually-hidden">{numberLabel} </span>
            {number}
          </p>
        </div>
      </div>
      <QartBasket className="q-band__basket" />
    </header>
  )
}

/** A titled block. Headings are small, spaced capitals so they organise the page without competing with figures. */
export function Section({
  title,
  aside,
  className = '',
  children,
}: {
  title: string
  aside?: ReactNode
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`q-section ${className}`}>
      <div className="q-section__head">
        <h2 className="q-eyebrow">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  )
}
