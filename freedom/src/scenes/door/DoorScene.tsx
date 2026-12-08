import * as m from 'motion/react-m'
import { AnimatePresence, useMotionValueEvent } from 'motion/react'
import { useRef, useState } from 'react'
import { Button } from '@/components/Button'
import { Motes } from '@/components/Motes'
import { useScrubVideo, type ScrubStatus } from '@/hooks/useScrubVideo'
import { useStory } from '@/story/store'
import styles from './DoorScene.module.css'
import doorVideo from './media/door.mp4'
import doorPoster from './media/door-poster.png'

const CAPTIONS: Record<ScrubStatus, string> = {
  loading: 'A little courage. A whole new world.',
  start: 'A little courage. A whole new world.',
  forward: 'She takes hold, and opens a new world.',
  paused: 'Take a moment. Continue when you’re ready.',
  reverse: 'Back to the beginning.',
  end: 'Freedom is on the other side.',
  error: 'This browser could not play the video. Try Chrome or Edge.',
}

const ACTION_LABELS: Record<ScrubStatus, string> = {
  loading: 'Open the doors',
  start: 'Open the doors',
  forward: 'Pause',
  paused: 'Continue opening',
  reverse: 'Pause',
  end: 'Close the doors',
  error: 'Open the doors',
}

export default function DoorScene() {
  const doorOpened = useStory((s) => s.flags.doorOpened)
  const setFlag = useStory((s) => s.setFlag)
  const updateFlag = useStory((s) => s.updateFlag)
  const goTo = useStory((s) => s.goTo)

  const door = useScrubVideo({
    rate: 0.85, // A little slower, so her first push and step have time to read.
    startAtEnd: doorOpened, // Coming back from beyond: the doors are already open.
    onReachEnd: () => setFlag('doorOpened', true),
  })
  const [scrubbing, setScrubbing] = useState(false)
  const slider = useRef<HTMLInputElement>(null)

  // Keep the slider in step with the video without re-rendering every frame.
  useMotionValueEvent(door.progress, 'change', (p) => {
    const input = slider.current
    if (!input || document.activeElement === input) return
    input.value = String(Math.round(p * 1000))
    input.setAttribute('aria-valuetext', `${Math.round(p * 100)}% open`)
  })

  const moving = door.status === 'forward' || door.status === 'reverse'

  function activate() {
    setScrubbing(false)
    if (moving) {
      door.pause()
      updateFlag('hesitations', (n) => n + 1)
    } else if (door.status === 'end') door.reverse()
    else void door.play()
  }

  function replay() {
    setScrubbing(false)
    door.seek(0)
    void door.play()
  }

  return (
    <div className={styles.experience}>
      <p className={styles.eyebrow}>Beyond the door</p>

      <div
        className={styles.stage}
        role="button"
        tabIndex={0}
        aria-label={ACTION_LABELS[door.status]}
        onClick={activate}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            activate()
          }
        }}
      >
        <video
          ref={door.videoRef}
          className={styles.video}
          src={doorVideo}
          poster={doorPoster}
          muted
          playsInline
          preload="auto"
          aria-label="A woman pushes open wooden doors onto a sunlit landscape"
        />
        <m.div className={styles.light} style={{ opacity: door.progress }} aria-hidden="true" />
        <Motes intensity={door.progress} />
      </div>

      <div className={styles.controls}>
        <Button onClick={activate}>{ACTION_LABELS[door.status]}</Button>
        <Button onClick={replay}>↻ Replay</Button>
      </div>

      <p className={styles.caption} aria-live="polite">
        {scrubbing && door.status === 'paused' ? 'Her hands lead the way.' : CAPTIONS[door.status]}
      </p>

      <label className={styles.timeline}>
        <span>Closed</span>
        <input
          ref={slider}
          type="range"
          min={0}
          max={1000}
          step={1}
          defaultValue={doorOpened ? 1000 : 0}
          aria-label="Door opening progress"
          onInput={(e) => {
            setScrubbing(true)
            door.seek(Number(e.currentTarget.value) / 1000)
          }}
        />
        <span>Open</span>
      </label>
      <p className={styles.hint}>Drag to move with her.</p>

      <AnimatePresence>
        {door.status === 'end' && (
          <m.div
            className={styles.onward}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.5, delay: 0.3 }}
          >
            <Button onClick={() => goTo('beyond')}>Step through →</Button>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  )
}
