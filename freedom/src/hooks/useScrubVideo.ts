import { useMotionValue, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'

export type ScrubStatus = 'loading' | 'start' | 'forward' | 'paused' | 'reverse' | 'end' | 'error'

interface Options {
  /** Playback speed in both directions. */
  rate?: number
  /** Begin at the last frame instead of the first (e.g. when returning to a finished scene). */
  startAtEnd?: boolean
  /** Called once each time playback reaches the end on its own (not when dragged or restored there). */
  onReachEnd?: () => void
}

/**
 * Plays a video forwards, backwards, or to any point, and exposes how far along it is.
 *
 * `progress` is a Motion value (0–1): bind it to `style` on motion elements and they follow the
 * video every frame without re-rendering React. `status` only changes when playback starts or stops.
 */
export function useScrubVideo({ rate = 1, startAtEnd = false, onReachEnd }: Options = {}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const progress = useMotionValue(startAtEnd ? 1 : 0)
  const [status, setStatus] = useState<ScrubStatus>('loading')

  // Latest values for callbacks that outlive a render.
  const reduced = useReducedMotion()
  const latest = useRef({ rate, reduced, onReachEnd })
  useEffect(() => {
    latest.current = { rate, reduced, onReachEnd }
  })

  const controls = useMemo(() => {
    let frame = 0
    // Bumped whenever playback stops, so callbacks from an older run (a late play() promise,
    // a queued animation frame) can tell they are stale and do nothing.
    let run = 0

    const video = () => videoRef.current
    // Stop one frame short of the true end: some browsers show black on the very last frame.
    const end = () => {
      const v = video()
      return v && Number.isFinite(v.duration) ? Math.max(0, v.duration - 1 / 24) : 0
    }
    const sync = () => {
      const v = video()
      const e = end()
      progress.set(v && e ? Math.min(1, v.currentTime / e) : 0)
    }
    const settle = () => {
      const p = progress.get()
      setStatus(p >= 0.99 ? 'end' : p <= 0.01 ? 'start' : 'paused')
    }
    const halt = () => {
      run++
      cancelAnimationFrame(frame)
      video()?.pause()
    }
    const finish = (atEnd: boolean, announce = true) => {
      halt()
      const v = video()
      if (!v) return
      v.currentTime = atEnd ? end() : 0
      progress.set(atEnd ? 1 : 0)
      setStatus(atEnd ? 'end' : 'start')
      if (atEnd && announce) latest.current.onReachEnd?.()
    }

    return {
      end,
      sync,
      settle,
      finish,

      async play() {
        const v = video()
        if (!v || !end()) return
        halt()
        const token = run
        if (latest.current.reduced) return finish(true)
        if (v.currentTime >= end()) v.currentTime = 0
        v.playbackRate = latest.current.rate
        setStatus('forward')
        try {
          await v.play()
        } catch {
          // Autoplay was blocked or playback was interrupted by another action.
          if (token === run) settle()
          return
        }
        const tick = () => {
          if (token !== run) return
          sync()
          if (v.currentTime >= end()) return finish(true)
          frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },

      reverse() {
        const v = video()
        if (!v || !end()) return
        halt()
        const token = run
        if (latest.current.reduced) return finish(false)
        setStatus('reverse')
        // Browsers can't play video backwards, so step the playhead back each frame.
        // This is smoothest when the video is encoded with a keyframe on every frame (ffmpeg -g 1).
        let previous = performance.now()
        const tick = (now: number) => {
          if (token !== run) return
          if (!v.seeking) {
            const elapsed = Math.min((now - previous) / 1000, 0.1)
            previous = now
            v.currentTime = Math.max(0, v.currentTime - elapsed * latest.current.rate)
            sync()
            if (v.currentTime <= 0.001) return finish(false)
          }
          frame = requestAnimationFrame(tick)
        }
        frame = requestAnimationFrame(tick)
      },

      pause() {
        halt()
        settle()
      },

      /** Jump to a point between 0 (start) and 1 (end). */
      seek(to: number) {
        const v = video()
        if (!v || !end()) return
        halt()
        const p = Math.min(1, Math.max(0, to))
        v.currentTime = p * end()
        progress.set(p)
        settle()
      },

      stopAll: halt,
    }
  }, [progress])

  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const onReady = () => {
      if (startAtEnd) controls.finish(true, false)
      else {
        controls.sync()
        controls.settle()
      }
    }
    const onError = () => {
      controls.stopAll()
      setStatus('error')
    }
    v.addEventListener('loadedmetadata', onReady)
    v.addEventListener('error', onError)
    if (v.readyState >= HTMLMediaElement.HAVE_METADATA) onReady()
    return () => {
      v.removeEventListener('loadedmetadata', onReady)
      v.removeEventListener('error', onError)
      controls.stopAll()
    }
  }, [controls, startAtEnd])

  return { videoRef, progress, status, ...controls }
}
