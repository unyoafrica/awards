# Qart documents

Qart's transaction documents on one shared system: the **sales receipt** (redesigned), the **merchant invoice** and the **bill payment receipt**.
They are React templates driven by data, with one stylesheet that covers screen, mobile, A4 PDF and 80 mm thermal slips.

This folder is self-contained, so it can move into the Qart codebase as it is. It is separate from the awards site in this repository: the site's build, lint and deploy do not touch it.

```bash
cd qart-documents
npm install
npm run dev                     # preview gallery: every document, state, viewport, and print-to-PDF
npm run build && npm run render # PDFs (A4, single-page share, thermal) and PNGs into renders/
```

See [`docs/design-spec.md`](docs/design-spec.md) for the typography, colour, spacing and component specification.

## Using the templates

```tsx
import './styles/fonts.css'
import './styles/tokens.css'
import './styles/documents.css'
import { SalesReceipt, MerchantInvoice, BillPaymentReceipt } from './index'

<SalesReceipt data={receipt} />                   // format="compact" for a thermal slip
<MerchantInvoice data={invoice} />
<BillPaymentReceipt data={billPayment} />
```

The data shapes are in `src/model/types.ts`. Money is an integer in minor units (kobo). Dates are ISO 8601 strings, shown in Africa/Lagos time unless `timeZone` is set.

**Ledger figures win.** If a record carries `totals` (subtotal, tax, total, paid, outstanding), the document prints those exact figures. It only computes the ones that are missing, so a receipt cannot disagree with the ledger. The same applies to invoice `status`: the invoicing system's value is used, and one is derived only when none is supplied.

**Old receipt payloads.** `fromLegacySalesReceipt()` maps the old receipt's flat fields into the new shape: merchant, receipt number, customer, payment date, items, subtotal, VAT, total, applied payments and outstanding.
The source of the current receipt was not available, so its field names are assumed. Rename them in `src/model/legacy.ts` to match the real payload.

**PDF in production.** Render the template HTML and print it with headless Chromium, the way `scripts/render.mjs` does. On-screen and PDF output then match exactly. `renderToStaticMarkup` works for server rendering; include the three stylesheets.

## Before this goes live

- **Nugros files.** Add the licensed Nugros files to `public/fonts/` (names are in the README there). Until then, the preview shows a notice and text falls back to the system sans-serif. The brand guidelines PDF contains no usable font files: its text is flattened outlines.
- **Verification QR.** Off for now, because there is no verification page yet. Set `verifyUrl` in `src/brand/qart.ts` to the real route and every document shows the QR block again.
- **Sample data.** Everything in `src/samples/` is preview data. The preview lists which values came from the brief and which are placeholders.
