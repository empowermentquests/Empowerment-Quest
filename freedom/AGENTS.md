# Agent guide: Freedom

Freedom is an animated, interactive story told across screens ("scenes"). It is a single-page
React 19 + TypeScript app built with Vite. Read `README.md` for the full layout; these are the rules.

## Core rules

- **A new screen is a new scene, never a new HTML file.** `index.html` is only Vite's entry point
  (an empty `#root` plus `src/main.tsx`). Leave it alone unless page metadata needs to change.
- **Shared story data lives in one Zustand store**, `src/story/store.ts` (`useStory`). It persists to
  localStorage under `freedom-story`. To let one scene tell a later scene something, add a field to
  `StoryFlags` and its default to `initialFlags`; read it with `useStory((s) => s.flags.x)` and write
  it with `setFlag` / `updateFlag`. If a saved field changes shape, bump the persist `version`.
  Do not add React context, prop drilling or a second store for story data.
- **Navigate with `goTo(id)`, `back()` and `restart()`** from the store. There is no router.
- **Animation uses Motion** (`motion/react`) under `LazyMotion` strict mode: use `m.*` from
  `import * as m from 'motion/react-m'`, never `motion.*`. Animate `opacity`, `transform` and
  `filter` only. Values that change every frame (video progress, scrubbing) are `MotionValue`s bound
  to `style`, never React state. Respect reduced motion (`MotionConfig reducedMotion="user"` is set
  in `App.tsx`; add `prefers-reduced-motion` CSS fallbacks for CSS animations).
- **Styles:** CSS Modules per component (`X.module.css`); shared colours and fonts are CSS
  variables in `src/styles/global.css`. No CSS-in-JS or Tailwind.
- **Media:** put it in the scene's own `media/` folder and `import` it; never base64-inline it or
  put it in `public/`. Reversible/scrubbable video should use `src/hooks/useScrubVideo.ts` and be
  encoded with a keyframe on every frame:
  `ffmpeg -i in.mp4 -c:v libx264 -g 1 -crf 23 -movflags +faststart -an out.mp4`.
- Import from `src` with the `@/` alias, e.g. `@/components/Button`.

## Adding a scene (4 steps)

1. Add the id to `SCENE_IDS` in `src/story/sceneIds.ts`.
2. Create `src/scenes/<id>/<Name>Scene.tsx` (default export) plus `<Name>Scene.module.css` and `media/`.
3. Register it in `src/story/scenes.ts` with `scene(() => import(...), [nextIds])`. The `next` list is
   preloaded while the scene plays, so keep it accurate.
4. Move to it from an earlier scene with `goTo('<id>')`.

`SceneStage` already cross-fades between scenes; a scene only renders its own content.

## Story so far

- `door`: a video of doors that can play forward, reverse and be scrubbed. Finishing sets
  `flags.doorOpened`; pausing mid-way counts `flags.hesitations`. "Step through →" calls
  `goTo('beyond')`.
- `beyond`: a **placeholder** for the screen after the door. It reads the flags to show shared
  state works. Replace or rename it when the real next screen is written.

## Before you say a change is done

- Run `npm run check` (typecheck + oxlint + Prettier check). Fix every error; run `npm run format`
  for formatting.
- Run `npm run build` and confirm it succeeds.
- Say plainly what you verified and what you could not (e.g. interactions not tried in a browser).
- Do not commit or push unless asked.
