import type { ReactNode } from 'react'
import { Lines } from '../components/Reveal'

interface QuestionSlideProps {
  lines: string[]
  left: number
  width?: number
  extra?: ReactNode
}

/** A big question on its own, centred on the frame like the Figma question screens. */
export function QuestionSlide({ lines, left, width, extra }: QuestionSlideProps) {
  return (
    <div className="wr-slide">
      {extra}
      <Lines as="h2" className="t-display s-question" style={{ left, width }} lines={lines} delay={0.08} />
    </div>
  )
}

export const question = (lines: string[], left: number, extra?: ReactNode) =>
  function Question() {
    return <QuestionSlide lines={lines} left={left} extra={extra} />
  }

/** The smaller version of the question that stays pinned top-left on answer slides. */
export function SmallQuestion({ lines }: { lines: string[] }) {
  return <Lines as="h2" className="t-question-sm" lines={lines} />
}
