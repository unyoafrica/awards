/**
 * Qart platform details printed on every document. Contacts are the ones published on the last page of the
 * Qart Brand Guidelines (Oct 2026). Change them here, not in templates.
 */
export const qart = {
  name: 'Qart',
  website: 'useqart.shop',
  supportEmail: 'hello@useqart.shop',
  address: 'No. 11 Olufeso Street, Obalateef Adam Estate, Iloro, Lagos, Nigeria',
  /**
   * Where a scanned QR code or typed reference lands to confirm a document is genuine.
   * Off (null) until Qart has a real verification page: documents then print no QR block.
   * To turn it on: (reference) => `https://useqart.shop/verify/${encodeURIComponent(reference)}`
   */
  verifyUrl: null as ((reference: string) => string) | null,
}
