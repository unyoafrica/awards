import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'

export type Tone = 'success' | 'pending' | 'danger' | 'neutral'

/** A status pill. The words carry the meaning; colour and icon reinforce it, so it reads in greyscale print too. */
export function StatusBadge({ tone, icon, children }: { tone: Tone; icon?: IconName; children: ReactNode }) {
  return (
    <span className={`q-badge q-badge--${tone}`}>
      {icon && <Icon name={icon} size={14} />}
      {children}
    </span>
  )
}
