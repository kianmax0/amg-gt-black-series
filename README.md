<h1 align="center">AMG GT Black Series</h1>

<p align="center">
  <a href="https://kianmax0.github.io/amg-gt-black-series/"><strong>Explore in 3D ↗</strong></a>
  &nbsp; · &nbsp;
  <a href="https://github.com/kianmax0/amg-gt-black-series/releases/latest">Offline download</a>
</p>

<p align="center">
  <a href="https://kianmax0.github.io/amg-gt-black-series/">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="public/cover.jpg">
      <img width="96%" src="docs/assembly.webp" alt="AMG GT Black Series separating into its mechanical assemblies and coming back together">
    </picture>
  </a>
</p>

<p align="center">
  <img width="23.5%" src="docs/wheel.webp" alt="Forged wheel and yellow brake caliper">
  <img width="23.5%" src="docs/v8.webp" alt="Biturbo V8 under the open hood">
  <img width="23.5%" src="docs/cockpit.webp" alt="Steering wheel and gauges through the open driver’s door">
  <img width="23.5%" src="docs/rear.webp" alt="Silver White rear bodywork, wing and exhaust">
</p>

<p align="center">
  <kbd>E</kbd>&nbsp;Start&nbsp;V8 &nbsp; <kbd>Space</kbd>&nbsp;Hold&nbsp;to&nbsp;rev &nbsp;
  <kbd>X</kbd>&nbsp;Exploded&nbsp;view &nbsp; <kbd>T</kbd>&nbsp;Labels &nbsp; <kbd>?</kbd>&nbsp;Controls
</p>

Drag to orbit, scroll to zoom or click a door, the hood or a lamp. In exploded view, press play to watch the pistons move.

<details>
<summary>Run locally · Node.js 24</summary>

**Offline ZIP** — Extract and run `node tools/server.mjs`. On macOS, double-click `amg-gt-black-series.command`.

**From source**

```sh
npm ci
npm run build
node tools/server.mjs
```

Use `npm run dev` for development. To test the build, run `npx playwright-core install chromium` followed by `npm test`.

</details>

Unofficial Three.js model · [Credits](public/CREDITS.txt)
