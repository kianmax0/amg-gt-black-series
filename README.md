# AMG GT Black Series · Clubsport

[**Open the 3D viewer**](https://kianmax0.github.io/amg/) · [Download the offline viewer](https://github.com/kianmax0/amg/releases/latest)

An unofficial, interactive illustration of the Mercedes-AMG GT Black Series. Open the hood, rev the V8 or separate the car into its assemblies and watch the crankshaft drive the pistons. The viewer uses Three.js, WebGL 2 and Web Audio.

[![Obsidian Black GT Black Series in three-quarter view](public/cover.jpg)](https://kianmax0.github.io/amg/)

## Explore the car

The lights start on. Hover over a door, the hood or a lamp to see its action, then click the part. With the hood open, click the engine bay to start or stop the V8. The light switch works independently of the engine.

The three buttons below the car control **ignition**, **exploded view** and **auto orbit**. The lower-left swatches select Obsidian Black or Silver White.

| Action | Control |
|---|---|
| Orbit, zoom or pan | Drag, scroll or right-drag. Shift-drag also pans. |
| Recenter | Double-click empty space |
| Turn the car, toggle auto orbit | Left or right arrow, A |
| Toggle left door, right door, hood or lights | 1, 2, 3 or L |
| Start or stop, rev | E, hold Space or the on-screen throttle |
| Change exhaust sound | Click Comfort, Sport or Race while the engine is running |
| Enter or leave exploded view | X |
| Toggle labels in exploded view | T |
| Save the current angle without controls | Camera icon. PNG, 3,840 pixels on its long edge. |
| Hide controls, go back | H, Esc |
| Replay opening, reset car, show shortcuts | I, R, ? |

The opening lasts six seconds. Click to skip it. Reduce Motion skips it automatically.

## Exploded view

The full assembly stays on screen. Use the slider to separate or reassemble it, the play button to animate the mechanisms and the tag button to label the assemblies. Drag to orbit or zoom in to inspect any area. The back arrow returns to the assembled car. Entering this mode stops the engine and closes the doors and hood. Your paint and lighting choices are retained.

## Run offline

Download the **AMG-Clubsport** ZIP from [Releases](https://github.com/kianmax0/amg/releases/latest) and extract it. With Node.js 24 installed, double-click **Launch AMG.command** on macOS or run `node tools/server.mjs` from the extracted folder on any platform. Open the local address shown in the terminal and keep the window open. Press Ctrl+C to stop the server.

## Build from source

Use Node.js 24. The build generates the geometry from `tools/model/` and writes the complete site to `dist/`.

```sh
npm ci
npm run build
node tools/server.mjs
```

For development, `npm run dev` generates the model and starts Vite. Run `npm run model` again after changing the geometry, then reload the page.

After building, run `npm run test:model` for geometry and linkage checks. For the full suite, install Chromium with `npx playwright-core install chromium` or set `CHROME` to a Chromium executable, then run `npm test`. The browser tests cover picking, lighting, audio, disassembly, responsive controls and PNG exports. They save captures in a temporary folder.

## Credits

The geometry and mechanisms are illustrative. The soundtrack combines a recording of other V8 engines with synthesized tones. See [asset sources and credits](public/CREDITS.txt) and the licenses for [Three.js](public/THREE-LICENSE.txt) and [Lucide](public/LUCIDE-LICENSE.txt).
