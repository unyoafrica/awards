# Qart transaction documents: design specification

Three documents on one system: **Sales receipt**, **Merchant invoice**, **Bill payment receipt**.
Direction: the information clarity of a banking receipt, the formality of a good invoice, and Qart's own identity.

## What the old receipt got wrong, and what replaced it

| Problem | Change |
| --- | --- |
| Oversized heading | The document type is now a small capitalised label in the header band. The amount is the largest thing on the page. |
| No sign of success | A confirmation panel with an icon, "Payment successful" and a "Paid in full" badge sits above everything else. |
| Merchant and customer blur together | "From" and "Billed to" columns with their own headings. |
| Amount under-emphasised | Amount received at 40px in Medium, with the currency code and kobo stepped down. |
| Items and totals not grouped | An itemised table, then a summary in three bands: how the total is built, the total, then settlement. |
| Unstructured whitespace | Space on a 4px grid with fixed section gaps (32px desktop, 24px mobile). |
| No Qart presence | The Qart wordmark in Qart Yellow on Dark Green, the Qart Basket along the header's foot, and a "Powered by Qart" signature. |
| No footer or support | A thank-you line, merchant contacts, Qart support, the Qart legal line, and a QR verification block once Qart has a verification page (off until then). |

All of the old fields are kept, including **Applied payments** and **Outstanding balance**.
A settled balance shows in green with "✓ Settled". A balance still owed shows on a yellow tint with "Still to pay".

## Brand

Colours are taken from the Qart Brand Guidelines PDF (Oct 2026). Where they differ from the hex codes in the written brief, the PDF wins:

| Token | Guidelines | Brief | Use |
| --- | --- | --- | --- |
| Qart Green | `#0D7D59` | `#18A957` | Success icon, Basket, invoice top strip, progress |
| Qart Yellow | `#FBD46B` | `#F5C542` | Wordmark on dark, amount due, partial-payment icon |
| Qart White | `#FEFBF6` | | Paper |
| Dark Green | `#031912` | | Ink, header band, amount-due panel |
| Brown | `#2B1B00` | `#2B1B00` | Text on yellow tints |
| Light Brown | `#6C5427` | | "Pending" text |

Derived values: ink-2 `#33433E`, ink-3 `#56635E`, hairline `#E6E0D3`, success text `#0A6A4B`.
There is also a functional red, `#B42318`, used only for Overdue and Failed. It is not a brand colour.
Every text pair passes WCAG AA. The lowest is ink-3 on paper, at 6.1:1.

Logo: the wordmark paths come from the guidelines' vector artwork (`src/brand/QartLogo.tsx`).
Only the colour pairings on the guidelines' "Logo Color" page are used.

## Typography: Nugros only

| Role | Size / line | Weight | Notes |
| --- | --- | --- | --- |
| Amount received / paid | 40px / 1.1 | Medium 500 | Code at 0.45em, kobo at 0.55em, 72% opacity; −0.02em tracking |
| Invoice amount due | 30px / 1.15 | Medium 500 | Yellow on Dark Green |
| Document title (invoice) | 28px / 32 | Medium 500 | |
| Merchant name | 18–20px / 26 | Medium 500 | |
| Party name, confirmation heading, thank-you | 16px / 22 | Medium 500 | |
| Summary total, amount-due bar | 16px | Bold 700 | |
| Field value, table cell | 14px / 1.45 | Regular / Medium | Values Medium, money in summaries Regular |
| Field label, secondary lines | 13px / 20 | Regular 400 | ink-3 |
| Section heading, table heading, doc type | 11px / 16 | Bold 700 | Uppercase, +0.08em tracking, ink-3 |
| Footnote, legal | 11px / 16 | Regular 400 | |

All figures use tabular lining numerals, so columns of money line up.
References use Nugros with tabular figures and +0.02em tracking, because Nugros has no monospace cut.

## Spacing and shape

4px grid: 4, 8, 12, 16, 20, 24, 32, 40, 48.

| | Desktop | Under 480px |
| --- | --- | --- |
| Page padding | 32px | 20px |
| Section gap | 32px | 24px |

Detail rows have 12px vertical padding with a hairline between them.
Radii: 16px for the document, 12px for panels, 8px for bars, full rounding for pills.

Widths: receipts are 600px wide; invoices are 794px wide (A4 at 96dpi); the thermal slip is 302px (80 mm).

## Components (`src/components`)

| Component | Role |
| --- | --- |
| `DocumentShell` | Page, width, format (`standard` or `compact`), sample strip |
| `ReceiptHeader` | Dark Green band: Qart logo, document type and number, Qart Basket. Used by all three documents |
| `Section` | Small-caps heading with a 1px ink rule |
| `DetailList` | Label/value rows. Drops empty values, supports copy buttons and references |
| `CopyValue` | Value with a copy button that shows on screen only |
| `PartyBlock`, `MerchantMark` | Merchant or customer identity; initials tile when there is no logo |
| `ItemsTable` | Receipt or invoice columns. Stacks under 520px; header repeats on each printed page |
| `Summary` | Build-up, total, settlement. `emphasis="due"` gives the invoice's amount-due bar |
| `Money` | `NGN 1,000.00` inline, or `hero` / `due` display sizes |
| `StatusBadge` | success / pending / danger / neutral, always with words |
| `Verification`, `QrCode` | QR code plus a typed reference, drawn as one SVG path. `Verification` renders nothing while `qart.verifyUrl` is unset |
| `DocFooter` | Thank-you, merchant and Qart contacts, Powered by Qart |

## Document structures

**Sales receipt**
1. Header
2. Confirmation (status, amount received, date or balance, paid to)
3. From / Billed to
4. Items
5. Summary
6. Transaction details (receipt number, date, method, reference, ID, status)
7. Footer (verification QR when enabled)

**Merchant invoice**
1. Header band, shared with the receipts: Qart wordmark, "Invoice" and the invoice number
2. Merchant identity and status
3. Dates and the amount-due panel ("NGN X paid of NGN Y invoice total", with a progress bar)
4. Bill from / Bill to
5. Items, with Discount and Tax columns
6. Summary ending in the Amount due bar
7. How to pay (bank details, payment-link QR, terms; hidden once paid or while draft)
8. Payments received
9. Notes and terms
10. Footer

Statuses are Draft (watermark, grey panel), Unpaid, Partially paid, Paid (green panel) and Overdue (red edge, "N days past due").

**Bill payment receipt**
1. Header
2. Confirmation (amount paid, provider and category; the badge says what was delivered)
3. Fulfilment: the token or PIN, large, grouped in fours and copyable; or the plan and the date it is active until
4. Category-specific details (`src/templates/billServices.ts`)
5. Payment breakdown and total
6. Transaction and fulfilment references
7. Footer

Each category shows only its own fields:

| Category | Fields |
| --- | --- |
| Electricity | Provider, customer, meter number and type, address, units, token |
| Airtime | Network, recipient |
| Data | Network, recipient, plan, volume, validity |
| Cable TV | Provider, smart card, package, duration |
| Internet | Provider, account ID, plan, period |
| Other | Any labelled fields |

## Formats

| Format | How |
| --- | --- |
| Desktop | Card on a neutral backdrop |
| Mobile | Container queries (not viewport), so the layout also adapts inside app webviews and email preview panes. Parties stack and table rows become two lines. |
| A4 print / PDF | `@page A4`, colours kept, table header repeats, panels and rows never split, copy buttons hidden. Invoices get "Page X of Y" from the render script. |
| Share PDF (receipts) | One page at the receipt's own size, like banking-app receipts |
| Thermal 80 mm | `format="compact"`: no fills, ink only, dashed rules, single column, `@page slip` |
