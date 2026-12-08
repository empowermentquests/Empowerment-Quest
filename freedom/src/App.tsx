import { domAnimation, LazyMotion, MotionConfig } from 'motion/react'
import { SceneStage } from '@/components/SceneStage'

export default function App() {
  return (
    // LazyMotion ships only the animation features we use. `strict` makes it an error to use the
    // heavier `motion.div` by mistake: always use `m.div` (import * as m from 'motion/react-m').
    // If you later need drag or layout animations, swap domAnimation for domMax.
    <LazyMotion features={domAnimation} strict>
      {/* "user": every animation follows the reader's reduced-motion setting. */}
      <MotionConfig reducedMotion="user">
        <main>
          <SceneStage />
        </main>
      </MotionConfig>
    </LazyMotion>
  )
}
