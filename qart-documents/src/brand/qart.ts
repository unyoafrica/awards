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
   * ILLUSTRATIVE: replace with the real verification route once it exists.
   */
  verifyUrl: (reference: string) => `https://useqart.shop/verify/${encodeURIComponent(reference)}`,
} as const
