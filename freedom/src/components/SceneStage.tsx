import * as m from 'motion/react-m'
import { AnimatePresence } from 'motion/react'
import { Suspense, useEffect } from 'react'
import { scenes } from '@/story/scenes'
import { useStory } from '@/story/store'
import styles from './SceneStage.module.css'

/** Shows the current scene and cross-fades whenever the story moves to another one. */
export function SceneStage() {
  const sceneId = useStory((s) => s.scene)
  const { Component, next } = scenes[sceneId]

  useEffect(() => {
    for (const id of next) void scenes[id].preload()
  }, [next])

  return (
    <AnimatePresence mode="wait">
      <m.section
        key={sceneId}
        className={styles.scene}
        initial={{ opacity: 0, filter: 'blur(6px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        exit={{ opacity: 0, filter: 'blur(6px)' }}
        transition={{ duration: 0.7, ease: [0.4, 0, 0.2, 1] }}
      >
        <Suspense fallback={null}>
          <Component />
        </Suspense>
      </m.section>
    </AnimatePresence>
  )
}
