// Everything the story says about the merchant. In production this comes from the
// merchant's 2026 analytics; for the preview it holds the figures shown in the Figma file.

import jacket from './assets/jacket.webp'
import ballerina from './assets/ballerina.webp'
import hat from './assets/hat.webp'
import slides from './assets/slides.webp'
import mug from './assets/mug.webp'

export const store = {
  name: 'Kezia clothing',
  year: 2026,
  nextYear: 2027,
}

export const sales = {
  total: 264,
  storefront: 144,
}

export const deliveries = {
  total: 212,
  city: 'Lagos',
}

export const areas = [
  { name: 'Yaba', orders: 74, tone: 'sun' },
  { name: 'Lekki', orders: 55, tone: 'mint' },
  { name: 'Surulere', orders: 55, tone: 'clay' },
] as const

export const bestseller = {
  name: 'Jackie’s Jacket',
  sold: 126,
  worth: 'N2,200,400',
  image: jacket,
}

export const products = [
  { name: 'Jackie’s Jacket', orders: 126, sales: 'N2,200,400', image: jacket },
  { name: 'Ballerina shoes', orders: 89, sales: 'N3,500,000', image: ballerina },
  { name: 'Baseball Hat ‘32', orders: 150, sales: 'N1,800,000', image: hat },
  { name: 'Oliver’s slides', orders: 76, sales: 'N4,200,000', image: slides },
  { name: 'Mia’s Mug', orders: 50, sales: 'N600,000', image: mug },
]

export const customers = {
  total: 160,
  returning: 48,
}

/** Top regulars, in the visual order of the design (left to right). */
export const regulars = [
  { rank: '2nd', name: 'Chioma E.', orders: 5, color: '#ffd167', rings: 7 },
  { rank: null, name: null, orders: 3, color: '#c78b01', rings: 7 },
  { rank: '1st', name: 'Adaeze O.', orders: 6, color: '#d9ed8d', rings: 7 },
  { rank: null, name: null, orders: 2, color: '#0e7756', rings: 7 },
  { rank: '3rd', name: 'Tunde B.', orders: 4, color: '#ffffff', rings: 7 },
] as const

export const badges = [10, 50, 100] as const

export const signals = [
  { value: 126, label: ['SOLD', 'PRODUCTS'], tone: 'lilac' },
  { value: 21, label: ['REPEAT', 'CUSTOMERS'], tone: 'ink' },
  { value: 200, label: ['TOTAL', 'SALES'], tone: 'cream' },
  { value: 9, label: ['MONTH', 'SALES', 'STREAK'], tone: 'mint' },
  { value: 34, label: ['COMPLETED', 'ORDERS'], tone: 'sun' },
] as const

/** Year figures the business personality is read from (see personality.ts). */
export const year = {
  /** Months in a row with at least one sale. */
  salesStreakMonths: 9,
  /** Products added to the shelf this year. */
  productsAdded: 5,
  /** Total sales value in naira, across every product. */
  revenue: products.reduce((sum, p) => sum + Number(p.sales.replace(/\D/g, '')), 0),
}

export const plan = [
  { title: 'Follow up on abandoned qarts', body: 'Qart reaches out to your customers in your own voice' },
  { title: 'Give discounts to regulars', body: 'Discount orders with loyalty points given by Qart' },
  { title: 'Run ads on your bestseller', body: 'Run ads across multiple channels at once' },
  { title: 'Use your earned perks', body: 'Get rewards like free deliveries and branded bags' },
]
