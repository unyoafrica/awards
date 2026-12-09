import { createElement } from 'react'
import type { SlideDef } from './types'
import { Cover } from './Cover'
import { Intro } from './Intro'
import { question } from './Question'
import { Area, Sales, Travel } from './Stats'
import { Bestseller, Shelf } from './Products'
import { Customers, TickField } from './Customers'
import { Milestones } from './Milestones'
import { LookAtYou, Progress } from './Signals'
import { Plan } from './Plan'

// The story in order. Chapters drive the eight segments of the progress bar.
export const slides: SlideDef[] = [
  { id: 'cover', label: 'QART Wrapped 2026', chapter: 0, theme: 'forest', duration: 6, header: 'store', footer: 'swipe', Component: Cover },
  { id: 'intro', label: 'Every order added up', chapter: 1, theme: 'forest', duration: 5, header: 'brand', footer: 'share', Component: Intro },
  { id: 'sales-q', label: 'How many sales did you make this year?', chapter: 2, theme: 'sun', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['How many', 'sales did you', 'make this year ?'], 16) },
  { id: 'sales', label: '264 sales', chapter: 2, theme: 'sun', duration: 6, header: 'brand', footer: 'share', Component: Sales },
  { id: 'travel-q', label: 'How far did your orders travel?', chapter: 3, theme: 'mint', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['How far did', 'your orders', 'travel ?'], 61) },
  { id: 'travel', label: '212 deliveries', chapter: 3, theme: 'mint', duration: 6, header: 'brand', footer: 'share', Component: Travel },
  { id: 'area-q', label: 'Which area ordered most?', chapter: 4, theme: 'forestMint', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['Which area', 'ordered most ?'], 32) },
  { id: 'area', label: 'Yaba', chapter: 4, theme: 'forestMint', duration: 6, header: 'brand', footer: 'share', Component: Area },
  { id: 'best-q', label: 'What was your bestseller?', chapter: 5, theme: 'cream', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['What', 'was your', 'bestseller ?'], 69) },
  { id: 'best', label: 'Jackie’s Jacket', chapter: 5, theme: 'cream', duration: 6, header: 'brand', footer: 'share', Component: Bestseller },
  { id: 'shelf-q', label: 'What else flew off your shelf?', chapter: 5, theme: 'paper', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['What else', 'flew off', 'your shelf ?'], 70) },
  { id: 'shelf', label: 'Ranked by units sold', chapter: 5, theme: 'paper', duration: 7, header: 'brand', footer: 'nav', Component: Shelf },
  { id: 'people-q', label: 'How many people bought from you?', chapter: 6, theme: 'charcoal', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['How many', 'people', 'bought from', 'you ?'], 51, createElement(TickField)) },
  { id: 'people', label: '160 customers', chapter: 6, theme: 'charcoal', duration: 7, header: 'brand', footer: 'share', Component: Customers },
  { id: 'milestones-q', label: 'What milestones did you cross?', chapter: 7, theme: 'lilac', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['What', 'milestones', 'did you cross?'], 33) },
  { id: 'milestones', label: '3 badges', chapter: 7, theme: 'lilac', duration: 6, header: 'brand', footer: 'share', Component: Milestones },
  { id: 'progress', label: '2026 a year of progress', chapter: 8, theme: 'charcoal', duration: 4, header: 'brand', footer: 'nav', Component: Progress },
  { id: 'signals', label: 'Look at you making moves', chapter: 8, theme: 'charcoal', duration: 7, header: 'brand', footer: 'share', Component: LookAtYou },
  { id: 'plan-q', label: 'So, what’s the plan for 2027?', chapter: 8, theme: 'mint', duration: 3.5, header: 'brand', footer: 'nav', Component: question(['So, what’s', 'the plan', 'for 2027?'], 77) },
  { id: 'plan', label: 'The plan for 2027', chapter: 8, theme: 'mint', duration: 7, header: 'brand', footer: 'share', Component: Plan },
]

export const CHAPTERS = 8
