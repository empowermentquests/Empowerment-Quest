import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { isSceneId, type SceneId } from './sceneIds'

/**
 * Everything the story remembers between screens. Add a field here (with its starting
 * value in `initialFlags`) whenever one scene needs to tell a later scene something.
 */
export interface StoryFlags {
  /** She made it all the way through the doors. */
  doorOpened: boolean
  /** How many times the reader paused while the doors were moving. */
  hesitations: number
}

const initialFlags: StoryFlags = {
  doorOpened: false,
  hesitations: 0,
}

interface StoryState {
  scene: SceneId
  /** Scenes visited before the current one, oldest first. */
  history: SceneId[]
  flags: StoryFlags

  goTo: (scene: SceneId) => void
  back: () => void
  setFlag: <K extends keyof StoryFlags>(key: K, value: StoryFlags[K]) => void
  updateFlag: <K extends keyof StoryFlags>(key: K, update: (value: StoryFlags[K]) => StoryFlags[K]) => void
  restart: () => void
}

type SavedStory = Pick<StoryState, 'scene' | 'history' | 'flags'>

export const useStory = create<StoryState>()(
  persist(
    (set) => ({
      scene: 'door',
      history: [],
      flags: initialFlags,

      goTo: (scene) =>
        set((state) => (state.scene === scene ? state : { scene, history: [...state.history, state.scene] })),
      back: () =>
        set((state) => {
          const previous = state.history.at(-1)
          return previous ? { scene: previous, history: state.history.slice(0, -1) } : state
        }),
      setFlag: (key, value) => set((state) => ({ flags: { ...state.flags, [key]: value } })),
      updateFlag: (key, update) =>
        set((state) => ({ flags: { ...state.flags, [key]: update(state.flags[key]) } })),
      restart: () => set({ scene: 'door', history: [], flags: initialFlags }),
    }),
    {
      // The reader's place survives a refresh. Bump `version` (and handle it in `migrate`)
      // whenever StoryFlags changes shape, so old saves don't break the app.
      name: 'freedom-story',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: ({ scene, history, flags }): SavedStory => ({ scene, history, flags }),
      merge: (saved, current) => {
        const s = (saved ?? {}) as Partial<SavedStory>
        return {
          ...current,
          // Ignore scenes that no longer exist, e.g. after a scene is renamed or removed.
          scene: isSceneId(s.scene) ? s.scene : current.scene,
          history: Array.isArray(s.history) ? s.history.filter(isSceneId) : current.history,
          flags: { ...initialFlags, ...s.flags },
        }
      },
    },
  ),
)
