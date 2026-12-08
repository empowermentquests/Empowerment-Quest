import * as m from 'motion/react-m'
import { Button } from '@/components/Button'
import { Motes } from '@/components/Motes'
import { useStory } from '@/story/store'
import doorOpen from '@/scenes/door/media/door-open.png'
import styles from './BeyondScene.module.css'

/** Placeholder second chapter: shows how a later scene reads what happened earlier. */
export default function BeyondScene() {
  const hesitations = useStory((s) => s.flags.hesitations)
  const back = useStory((s) => s.back)
  const restart = useStory((s) => s.restart)

  const line =
    hesitations === 0
      ? 'She never looked back.'
      : `She paused ${hesitations} ${hesitations === 1 ? 'time' : 'times'}, and still she went.`

  return (
    <div className={styles.beyond}>
      <m.div
        className={styles.view}
        initial={{ scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 2.4, ease: 'easeOut' }}
      >
        <img src={doorOpen} alt="A sunlit landscape beyond the open doors" />
        <Motes intensity={1} />
      </m.div>

      <m.p
        className={styles.line}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.8 }}
      >
        {line}
      </m.p>

      <div className={styles.controls}>
        <Button onClick={back}>← Back through the door</Button>
        <Button onClick={restart}>Begin again</Button>
      </div>
    </div>
  )
}
