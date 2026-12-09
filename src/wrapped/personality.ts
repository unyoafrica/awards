// The merchant's business personality. Each of the five is read from one figure of the
// year, compared with what a typical Qart store of the same size reaches. The figure
// furthest above its benchmark names the personality, and only that one is shown.
// In production the benchmarks come from Qart's analytics for the store's size band.

import { customers, deliveries, sales, year } from './data'

export type PersonalityId = 'hustler' | 'builder' | 'connector' | 'operator' | 'mogul'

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
  },
  {
    id: 'builder',
    name: 'Builder',
    article: 'a',
    line: 'You kept adding to your shelf.',
    because: `${year.productsAdded} new products this year.`,
    score: year.productsAdded / 6,
  },
  {
    id: 'connector',
    name: 'Connector',
    article: 'a',
    line: 'Your customers kept coming back.',
    because: `${Math.round(repeatShare * 100)}% of your customers ordered again.`,
    score: repeatShare / 0.25,
  },
  {
    id: 'operator',
    name: 'Operator',
    article: 'an',
    line: 'Your orders went out smooth and on time.',
    because: `${deliveries.total} of ${sales.total} orders delivered.`,
    score: deliveredShare / 0.9,
  },
  {
    id: 'mogul',
    name: 'Mogul',
    article: 'a',
    line: 'Your sales added up big.',
    because: `${naira(year.revenue)} in sales this year.`,
    score: year.revenue / 10_000_000,
  },
]

/** The one personality this merchant gets. */
export const personality = personalities.reduce((best, p) => (p.score > best.score ? p : best))
