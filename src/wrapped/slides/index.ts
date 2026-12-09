import type { Ask, SlideDef } from './types'
import { Cover } from './Cover'
import { Intro } from './Intro'
import { Area, Sales, Travel } from './Stats'
import { Bestseller, Shelf } from './Products'
import { Customers, TickField } from './Customers'
import { Milestones } from './Milestones'
import { LookAtYou, Progress } from './Signals'
import { Plan } from './Plan'
import { Personality } from './Personality'
import { personality } from '../personality'

/** Each question is asked big on its own screen, then moves up to sit above its answer. */
const asks = {
  sales: { big: ['How many', 'sales did you', 'make this year ?'], small: ['How many', 'sales did you', 'make this year ?'], left: 16 },
  travel: { big: ['How far did', 'your orders', 'travel ?'], small: ['How far did', 'your orders', 'travel ?'], left: 61 },
  area: { big: ['Which area', 'ordered most ?'], small: ['Which area', 'ordered most ?'], left: 32 },
  best: { big: ['What', 'was your', 'bestseller ?'], small: ['What', 'was your', 'bestseller ?'], left: 69 },
  shelf: { big: ['What else', 'flew off', 'your shelf ?'], small: ['What else', 'flew off', 'your shelf ?'], left: 70 },
  people: { big: ['How many', 'people', 'bought from', 'you ?'], small: ['How many people', 'bought from', 'you ?'], left: 51 },
  milestones: { big: ['What', 'milestones', 'did you cross?'], small: ['What', 'milestones', 'did you cross?'], left: 33 },
  persona: { big: ['Guess your', 'personality'], small: ['Guess your', 'personality'], left: 32 },
  plan: { big: ['So, what’s', 'the plan', 'for 2027?'], small: ['So, what’s', 'the plan', 'for 2027?'], left: 77 },
} satisfies Record<string, Ask>

const QUESTION = { duration: 2.8, header: 'brand', footer: 'nav', askSize: 'big' } as const
const ANSWER = { header: 'brand', enter: 'morph', askSize: 'small' } as const

// The story in order. Each section (a question and its answer, or the intro and the year
// in progress) has its own chapter, and so its own segment of the progress bar.
export const slides: SlideDef[] = [
  { id: 'cover', label: 'QART Wrapped 2026', chapter: 0, theme: 'forest', duration: 6, header: 'store', footer: 'swipe', enter: 'fade', Component: Cover },
  { id: 'intro', label: 'Every order added up', chapter: 1, theme: 'forest', duration: 5, header: 'brand', footer: 'share', enter: 'iris', Component: Intro },
  { ...QUESTION, id: 'sales-q', label: 'How many sales did you make this year?', chapter: 2, theme: 'sun', enter: 'wipe', ask: asks.sales },
  { ...ANSWER, id: 'sales', label: '264 sales', chapter: 2, theme: 'sun', duration: 6, footer: 'share', ask: asks.sales, Component: Sales },
  { ...QUESTION, id: 'travel-q', label: 'How far did your orders travel?', chapter: 3, theme: 'mint', enter: 'cube', ask: asks.travel },
  { ...ANSWER, id: 'travel', label: '212 deliveries', chapter: 3, theme: 'mint', duration: 6, footer: 'share', ask: asks.travel, Component: Travel },
  { ...QUESTION, id: 'area-q', label: 'Which area ordered most?', chapter: 4, theme: 'forestMint', enter: 'diagonal', ask: asks.area },
  { ...ANSWER, id: 'area', label: 'Yaba', chapter: 4, theme: 'forestMint', duration: 6, footer: 'share', ask: asks.area, Component: Area },
  { ...QUESTION, id: 'best-q', label: 'What was your bestseller?', chapter: 5, theme: 'cream', enter: 'split', ask: asks.best },
  { ...ANSWER, id: 'best', label: 'Jackie’s Jacket', chapter: 5, theme: 'cream', duration: 6, footer: 'share', ask: asks.best, Component: Bestseller },
  { ...QUESTION, id: 'shelf-q', label: 'What else flew off your shelf?', chapter: 6, theme: 'paper', enter: 'zoom', ask: asks.shelf },
  { ...ANSWER, id: 'shelf', label: 'Ranked by units sold', chapter: 6, theme: 'paper', duration: 7, footer: 'nav', ask: asks.shelf, Component: Shelf },
  { ...QUESTION, id: 'people-q', label: 'How many people bought from you?', chapter: 7, theme: 'charcoal', enter: 'push', ask: asks.people, Scenery: TickField },
  { ...ANSWER, id: 'people', label: '160 customers', chapter: 7, theme: 'charcoal', duration: 7, footer: 'share', ask: asks.people, Scenery: TickField, Component: Customers },
  { ...QUESTION, id: 'milestones-q', label: 'What milestones did you cross?', chapter: 8, theme: 'lilac', enter: 'cube', ask: asks.milestones },
  { ...ANSWER, id: 'milestones', label: '3 badges', chapter: 8, theme: 'lilac', duration: 6, footer: 'share', ask: asks.milestones, Component: Milestones },
  { id: 'progress', label: '2026 a year of progress', chapter: 9, theme: 'charcoal', duration: 4, header: 'brand', footer: 'nav', enter: 'wipe', Component: Progress },
  { id: 'signals', label: 'Look at you making moves', chapter: 9, theme: 'charcoal', duration: 7, header: 'brand', footer: 'share', enter: 'push', Component: LookAtYou },
  // Business personality: one of five, read from the year (see personality.ts).
  { ...QUESTION, id: 'persona-q', label: 'Guess your personality', chapter: 10, theme: 'cocoa', enter: 'diagonal', ask: asks.persona },
  {
    ...ANSWER,
    id: 'persona',
    label: `You’re ${personality.article} ${personality.name}`,
    chapter: 10,
    theme: 'cocoa',
    duration: 8,
    footer: 'share',
    ask: asks.persona,
    Component: Personality,
  },
  { ...QUESTION, id: 'plan-q', label: 'So, what’s the plan for 2027?', chapter: 11, theme: 'mint', enter: 'iris', ask: asks.plan },
  { ...ANSWER, id: 'plan', label: 'The plan for 2027', chapter: 11, theme: 'mint', duration: 7, footer: 'share', ask: asks.plan, Component: Plan },
]

/** One progress segment per section; the cover sits outside them. */
export const CHAPTERS = Math.max(...slides.map((s) => s.chapter))
