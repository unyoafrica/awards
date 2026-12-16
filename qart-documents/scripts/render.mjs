#!/usr/bin/env node
/**
 * Renders every sample to PDF (A4 for invoices and receipts, 80 mm for thermal slips) and to PNG screenshots
 * (desktop and mobile), from the built preview. This is the same path a production PDF service would take:
 * headless Chromium printing the document HTML, so the PDF matches what customers see on screen.
 *
 *   npm run build && npm run render              # writes renders/
 *   npm run render -- --out ../some/dir --only invoice
 */
import { mkdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { preview } from 'vite'

// Playwright is resolved like require() does, so a global or workspace install works (npm i -D playwright otherwise).
const { chromium } = createRequire(import.meta.url)('playwright')

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 ? args[i + 1] : fallback
}
const out = resolve(arg('out', 'renders'))
const only = arg('only')
const port = Number(arg('port', 4178))
mkdirSync(out, { recursive: true })

const jobs = {
  sales: ['paid', 'partial'],
  invoice: ['paid', 'unpaid', 'partially_paid', 'overdue', 'draft', 'long'],
  bill: ['electricity', 'airtime', 'data', 'cable', 'internet'],
}

const server = await preview({ preview: { port, strictPort: true } })
const base = `http://localhost:${port}/`

const browser = await chromium.launch()
try {
  for (const [doc, variants] of Object.entries(jobs)) {
    if (only && only !== doc) continue
    for (const variant of variants) {
      const name = `${doc}-${variant}`
      const url = (view) => `${base}?doc=${doc}&variant=${variant}&view=${view}&bare`

      // Desktop screenshot and A4 PDF
      const page = await browser.newPage({ viewport: { width: doc === 'invoice' ? 900 : 700, height: 900 } })
      await page.goto(url('desktop'))
      await page.evaluate(() => document.fonts.ready)
      await page.locator('.q-doc').screenshot({ path: `${out}/${name}-desktop.png` })
      await page.evaluate(() => (document.title = document.querySelector('.q-doc').getAttribute('aria-label')))

      // Receipts: a single-page "share" PDF at the receipt's own size, the way banking apps share receipts.
      if (doc !== 'invoice') {
        const box = await page.locator('.q-doc').boundingBox()
        const share = await browser.newPage({ viewport: { width: Math.ceil(box.width), height: 900 } })
        await share.goto(url('desktop'))
        await share.evaluate(() => document.fonts.ready)
        await share.addStyleTag({
          content: '@page{size:auto;margin:0} .pv-bare{padding:0} .q-doc{border-radius:0;box-shadow:none}',
        })
        await share.emulateMedia({ media: 'print' })
        const h = await share.locator('.q-doc').evaluate((el) => el.getBoundingClientRect().height)
        await share.pdf({
          path: `${out}/${name}-share.pdf`,
          width: `${Math.ceil(box.width)}px`,
          height: `${Math.ceil(h) + 2}px`,
          printBackground: true,
          pageRanges: '1',
        })
        await share.close()
      }

      // A4, as printed from a browser or attached to an email
      await page.emulateMedia({ media: 'print' })
      await page.pdf({
        path: `${out}/${name}${doc === 'invoice' ? '' : '-a4'}.pdf`,
        format: 'A4',
        printBackground: true,
        preferCSSPageSize: true,
        displayHeaderFooter: doc === 'invoice',
        headerTemplate: '<span></span>',
        footerTemplate:
          '<div style="width:100%;padding:0 12mm;font:9px sans-serif;color:#56635e;display:flex;justify-content:space-between">' +
          '<span class="title"></span><span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span></div>',
      })
      await page.close()

      // Mobile screenshot at iPhone width
      const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 })
      await phone.goto(url('mobile'))
      await phone.evaluate(() => document.fonts.ready)
      await phone.locator('.q-doc').screenshot({ path: `${out}/${name}-mobile.png` })
      await phone.close()

      // Thermal slip for receipts: 80 mm wide, as tall as the content
      if (doc !== 'invoice') {
        // 74 mm printable width (80 mm paper, 3 mm margins) is about 280 CSS px; measure at that width.
        const slip = await browser.newPage({ viewport: { width: 280, height: 900 } })
        await slip.goto(url('compact'))
        await slip.evaluate(() => document.fonts.ready)
        await slip.addStyleTag({ content: '.pv-bare{padding:0}' })
        await slip.locator('.q-doc').screenshot({ path: `${out}/${name}-thermal.png` })
        await slip.addStyleTag({ content: '@page slip{size:auto;margin:0}' })
        await slip.emulateMedia({ media: 'print' })
        const height = await slip.locator('.q-doc').evaluate((el) => el.getBoundingClientRect().height)
        await slip.pdf({
          path: `${out}/${name}-thermal.pdf`,
          width: '80mm',
          height: `${Math.ceil(height * 0.2646 + 10)}mm`, // px to mm, plus margins
          printBackground: true,
          margin: { top: '3mm', bottom: '3mm', left: '3mm', right: '3mm' },
        })
        await slip.close()
      }
      console.log(`rendered ${name}`)
    }
  }
} finally {
  await browser.close()
  await server.close()
}
