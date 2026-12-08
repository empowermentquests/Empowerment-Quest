import * as m from 'motion/react-m'
import { type MotionValue } from 'motion/react'
import type { CSSProperties } from 'react'
import styles from './Motes.module.css'

const MOTES = Array.from({ length: 18 }, (_, i) => ({
  '--x': `${8 + ((i * 37) % 84)}%`,
  '--y': `${20 + ((i * 17) % 78)}%`,
  '--duration': `${5 + (i % 6)}s`,
  '--delay': `-${i % 9}s`,
})) as CSSProperties[]

/** Drifting specks of light. `intensity` (0–1) fades them in without re-rendering React. */
export function Motes({ intensity }: { intensity: MotionValue<number> | number }) {
  return (
    <m.div className={styles.motes} style={{ opacity: intensity }} aria-hidden="true">
      {MOTES.map((style, i) => (
        <i key={i} className={styles.mote} style={style} />
      ))}
    </m.div>
  )
}
