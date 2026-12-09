// The merchant's business personality. Each of the five is read from one figure of the
// year, compared with what a typical Qart store of the same size reaches. The figure
// furthest above its benchmark names the personality, and only that one is shown.
// In production the benchmarks come from Qart's analytics for the store's size band.

import { customers, deliveries, sales, year } from './data'
import type { ThemeName } from './themes'

export type PersonalityId = 'hustler' | 'builder' | 'connector' | 'operator' | 'mogul'

export interface BadgeColors {
  /** The sticker itself. */
  fill: string
  /** Ring text and the small flowers on the ring. */
  text: string
  /** The flower in the middle. */
  petals: string
  /** Eyes and mouth. */
  ink: string
  tongue: string
}

export interface Personality {
  id: PersonalityId
  name: string
  article: 'a' | 'an'
  /** One line on what the personality means. */
  line: string
  /** The figure that earned it, in plain words. */
  because: string
  /** How far above the benchmark that figure is. */
  score: number
  theme: ThemeName
  badge: BadgeColors
}

const naira = (n: number) => `N${n.toLocaleString('en-NG')}`

const repeatShare = customers.returning / customers.total
const deliveredShare = deliveries.total / sales.total

export const personalities: Personality[] = [
  {
    id: 'hustler',
    name: 'Hustler',
    article: 'a',
    line: 'You never stopped selling.',
    because: `${year.salesStreakMonths} months in a row with sales.`,
    score: year.salesStreakMonths / 6,
    theme: 'blush',
    badge: { fill: '#1b1f8f', text: '#fff4ea', petals: '#c3d1ff', ink: '#0b0d33', tongue: '#f490b4' },
  },
  {
    id: 'builder',
    name: 'Builder',
    article: 'a',
    line: 'You kept adding to your shelf.',
    because: `${year.productsAdded} new products this year.`,
    score: year.productsAdded / 6,
    theme: 'mint',
    badge: { fill: '#0e4332', text: '#fff4ea', petals: '#ffd167', ink: '#031912', tongue: '#f490b4' },
  },
  {
    id: 'connector',
    name: 'Connector',
    article: 'a',
    line: 'Your customers kept coming back.',
    because: `${Math.round(repeatShare * 100)}% of your customers ordered again.`,
    score: repeatShare / 0.25,
    theme: 'sun',
    badge: { fill: '#e4572e', text: '#fff4ea', petals: '#ffecb4', ink: '#2b1b00', tongue: '#f490b4' },
  },
  {
    id: 'operator',
    name: 'Operator',
    article: 'an',
    line: 'Your orders went out smooth and on time.',
    because: `${deliveries.total} of ${sales.total} orders delivered.`,
    score: deliveredShare / 0.9,
    theme: 'lilac',
    badge: { fill: '#04021d', text: '#fff4ea', petals: '#c4ebac', ink: '#04021d', tongue: '#f490b4' },
  },
  {
    id: 'mogul',
    name: 'Mogul',
    article: 'a',
    line: 'Your sales added up big.',
    because: `${naira(year.revenue)} in sales this year.`,
    score: year.revenue / 10_000_000,
    theme: 'forest',
    badge: { fill: '#fbd46b', text: '#2b1b00', petals: '#fff7e0', ink: '#2b1b00', tongue: '#f490b4' },
  },
]

/** The one personality this merchant gets. */
export const personality = personalities.reduce((best, p) => (p.score > best.score ? p : best))
