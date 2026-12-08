import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { SceneId } from './sceneIds'

interface SceneEntry {
  Component: LazyExoticComponent<ComponentType>
  /** Downloads the scene's code ahead of time so the transition into it never stalls. */
  preload: () => Promise<unknown>
  /** Scenes the reader can reach from here; they are preloaded while this one plays. */
  next: SceneId[]
}

function scene(load: () => Promise<{ default: ComponentType }>, next: SceneId[]): SceneEntry {
  return { Component: lazy(load), preload: load, next }
}

// Each scene is its own code chunk: the reader only downloads what they are about to see.
export const scenes: Record<SceneId, SceneEntry> = {
  door: scene(() => import('@/scenes/door/DoorScene'), ['beyond']),
  beyond: scene(() => import('@/scenes/beyond/BeyondScene'), ['door']),
}
