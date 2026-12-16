import { useEffect, useState } from 'react'
import { QartLogo } from '../brand/QartLogo'
import type { DocFormat } from '../components/layout'
import { bills, invoices, salesReceipts, type Sample } from '../samples'
import { BillPaymentReceipt } from '../templates/BillPaymentReceipt'
import { MerchantInvoice } from '../templates/MerchantInvoice'
import { SalesReceipt } from '../templates/SalesReceipt'

type DocKey = 'sales' | 'invoice' | 'bill'
type View = 'desktop' | 'mobile' | 'compact'

const DOCS: Record<DocKey, { label: string; samples: Sample<unknown>[] }> = {
  sales: { label: 'Sales receipt', samples: salesReceipts as Sample<unknown>[] },
  invoice: { label: 'Merchant invoice', samples: invoices as Sample<unknown>[] },
  bill: { label: 'Bill payment receipt', samples: bills as Sample<unknown>[] },
}

const VIEWS: { key: View; label: string }[] = [
  { key: 'desktop', label: 'Desktop' },
  { key: 'mobile', label: 'Mobile' },
  { key: 'compact', label: 'Thermal 80 mm' },
]

/** Reads and writes the selection in the URL, so a view can be linked, and rendered to PDF by scripts/render.mjs. */
function useUrlState() {
  const params = new URLSearchParams(location.search)
  const [doc, setDoc] = useState<DocKey>((params.get('doc') as DocKey) || 'sales')
  const [variant, setVariant] = useState(params.get('variant') || DOCS[doc].samples[0]!.id)
  const [view, setView] = useState<View>((params.get('view') as View) || 'desktop')
  const bare = params.has('bare') // document only: no toolbar, no notes (used for PDF and screenshots)
  useEffect(() => {
    const p = new URLSearchParams({ doc, variant, view })
    if (bare) p.set('bare', '')
    history.replaceState(null, '', `?${p}`)
  }, [doc, variant, view, bare])
  return { doc, setDoc, variant, setVariant, view, setView, bare }
}

function useNugrosLoaded() {
  const [state, setState] = useState<'checking' | 'loaded' | 'missing'>('checking')
  useEffect(() => {
    document.fonts.ready.then(async () => {
      await Promise.allSettled([document.fonts.load('400 14px Nugros'), document.fonts.load('500 14px Nugros')])
      const ok = [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Nugros' && f.status === 'loaded')
      setState(ok ? 'loaded' : 'missing')
    })
  }, [])
  return state
}

export function Preview() {
  const s = useUrlState()
  const font = useNugrosLoaded()
  const samples = DOCS[s.doc].samples
  const sample = samples.find((x) => x.id === s.variant) ?? samples[0]!
  const format: DocFormat = s.view === 'compact' ? 'compact' : 'standard'
  const compactAllowed = s.doc !== 'invoice'
  const view = !compactAllowed && s.view === 'compact' ? 'desktop' : s.view

  const doc =
    s.doc === 'sales' ? (
      <SalesReceipt data={sample.data as never} format={format} sample={!s.bare} />
    ) : s.doc === 'invoice' ? (
      <MerchantInvoice data={sample.data as never} sample={!s.bare} />
    ) : (
      <BillPaymentReceipt data={sample.data as never} format={format} sample={!s.bare} />
    )

  if (s.bare) return <main className={`pv-bare pv-bare--${view}`}>{doc}</main>

  return (
    <div className="pv">
      <header className="pv-bar">
        <div className="pv-bar__brand">
          <QartLogo height={16} />
          <span>Documents</span>
        </div>
        <nav className="pv-tabs" aria-label="Document type">
          {(Object.keys(DOCS) as DocKey[]).map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={s.doc === k}
              onClick={() => {
                s.setDoc(k)
                s.setVariant(DOCS[k].samples[0]!.id)
              }}
            >
              {DOCS[k].label}
            </button>
          ))}
        </nav>
        <button type="button" className="pv-print" onClick={() => window.print()}>
          Print or save as PDF
        </button>
      </header>

      <div className="pv-controls">
        <label>
          <span>{s.doc === 'bill' ? 'Bill type' : 'State'}</span>
          <select value={sample.id} onChange={(e) => s.setVariant(e.target.value)}>
            {samples.map((x) => (
              <option key={x.id} value={x.id}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
        <div className="pv-seg" role="group" aria-label="Viewport">
          {VIEWS.filter((v) => compactAllowed || v.key !== 'compact').map((v) => (
            <button key={v.key} type="button" aria-pressed={view === v.key} onClick={() => s.setView(v.key)}>
              {v.label}
            </button>
          ))}
        </div>
      </div>

      {font === 'missing' && (
        <p className="pv-font" role="status">
          Nugros is not loaded, so text is falling back to the system sans-serif. Add the licensed font files to{' '}
          <code>qart-documents/public/fonts/</code> (see the README there) to see the documents in Qart&rsquo;s typeface.
        </p>
      )}

      <div className="pv-stage">
        <div className={`pv-frame pv-frame--${view}`}>{doc}</div>
        <aside className="pv-notes" aria-label="About this sample">
          <h2>About this sample</h2>
          <h3>From the brief</h3>
          <ul>
            {sample.supplied.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <h3>Illustrative placeholders</h3>
          <ul>
            {sample.illustrative.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  )
}
