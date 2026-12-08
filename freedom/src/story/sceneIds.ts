/**
 * Every screen in the story, in reading order. Add a new id here first;
 * TypeScript will then point at everywhere else that needs to know about it.
 */
export const SCENE_IDS = ['door', 'beyond'] as const

export type SceneId = (typeof SCENE_IDS)[number]

export const isSceneId = (value: unknown): value is SceneId =>
  typeof value === 'string' && (SCENE_IDS as readonly string[]).includes(value)
