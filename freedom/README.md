# Freedom

An animated, interactive story. React 19 + TypeScript, built with Vite.

## Commands

| Command           | What it does                                                |
| ----------------- | ----------------------------------------------------------- |
| `npm run dev`     | Start the dev server with instant reload                    |
| `npm run build`   | Type-check and build the production site into `dist/`       |
| `npm run preview` | Serve the production build locally                          |
| `npm run check`   | Type-check, lint, and check formatting (run before commits) |
| `npm run format`  | Auto-format every file                                      |

## How it fits together

```
src/
  story/
    sceneIds.ts     every scene's id, in reading order
    scenes.ts       which component plays each scene, and which scenes come next
    store.ts        the shared story state (current scene, history, flags); saved across refreshes
  scenes/
    door/           one folder per scene: component, styles, and its own media
    beyond/
  components/       pieces shared by scenes (SceneStage transitions, Button, Motes)
  hooks/            reusable behaviour (useScrubVideo: play / reverse / scrub a video)
  styles/global.css colours, fonts and base styles
```

- **Sharing data between screens:** add a field to `StoryFlags` in `src/story/store.ts`, then read it
  with `useStory((s) => s.flags.yourField)` and change it with `setFlag` / `updateFlag`.
  If you change the shape of saved data, bump `version` in the store so old saves are handled.
- **Animation:** use Motion's `m.div`, `m.p` and so on (`import * as m from 'motion/react-m'`), not `motion.div`.
  For values that change every frame (like video progress), pass a Motion value to `style` so React
  doesn't re-render each frame. Animate `opacity`, `transform` and `filter`, not `width`, `top` or `margin`.
- **Media:** keep each scene's media in its folder and `import` it. Vite gives it a cache-friendly file name.
  For videos that play backwards or get scrubbed, re-encode with a keyframe on every frame:
  `ffmpeg -i in.mp4 -c:v libx264 -g 1 -crf 23 -movflags +faststart -an out.mp4`.

## Adding a scene

1. Add its id to `SCENE_IDS` in `src/story/sceneIds.ts`.
2. Create `src/scenes/<id>/<Name>Scene.tsx` with a default export.
3. Register it in `src/story/scenes.ts` (TypeScript will flag the missing entry).
4. Move to it from another scene with `useStory((s) => s.goTo)('<id>')`.
