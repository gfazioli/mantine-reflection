# CLAUDE.md

## Project
`@gfazioli/mantine-reflection` — A Mantine 9 React component that creates a reflection effect on images or any other component. Supports responsive reflection distance, dark mode shadow, blur without edge clipping, and accessibility. Requires React 19 and TypeScript 6.

## Commands
| Command | Purpose |
|---------|---------|
| `yarn build` | Build the npm package via Rollup |
| `yarn dev` | Start the Next.js docs dev server (port 9281) |
| `yarn test` | Full test suite (syncpack + oxfmt + typecheck + lint + jest) |
| `yarn jest` | Run only Jest unit tests |
| `yarn docgen` | Generate component API docs (docgen.json) |
| `yarn docs:build` | Build the Next.js docs site for production |
| `yarn docs:deploy` | Build and deploy docs to GitHub Pages |
| `yarn lint` | Run oxlint + Stylelint |
| `yarn format:write` | Format all files with oxfmt |
| `yarn storybook` | Start Storybook dev server |
| `yarn clean` | Remove build artifacts |
| `yarn release:patch` | Bump patch version and deploy docs |
| `diny yolo` | AI-assisted commit (stage all, generate message, commit + push); it needs a TTY, so from Claude Code commit with `git commit` + `git push` |

> **Important**: After changing the public API, always run `yarn clean && yarn build` before `yarn test`.

## Architecture

### Workspace Layout
Yarn workspaces monorepo with two workspaces: `package/` (npm package) and `docs/` (Next.js 16 documentation site).

### Package Source (`package/src/`)
- `Reflection.tsx` — Main component (factory pattern)
- `Reflection.module.css` — CSS Modules with direction variants and animation keyframes
- `index.ts` — Public exports

Single-component package built with Mantine's `factory<ReflectionFactory>` pattern.

### Build Pipeline
Rollup bundles to dual ESM/CJS with `'use client'` banner. CSS modules hashed with `hash-css-selector` (prefix `me`). TypeScript declarations via `rollup-plugin-dts`. CSS split into `styles.css` and `styles.layer.css`.

## Component Details

### Responsive props
The following props accept `StyleProp<...>` — either a static value or a Mantine breakpoint object (e.g., `{ base: 0, md: 20 }`):
- `reflectionDistance` — `StyleProp<MantineSize | number | (string & {})>`
- `reflectionOpacity` — `StyleProp<number | (string & {})>`
- `reflectionBlur` — `StyleProp<number | (string & {})>`
- `shadowSize` — `StyleProp<MantineSize | number | (string & {})>`

Responsive values are resolved via a `ReflectionMediaVariables` component using `InlineStyles` + CSS media queries (same pattern as Mantine's `SimpleGrid`). No React re-renders on resize. When `reflectionBlur` is responsive, `--reflection-blur-padding` is also set per breakpoint to prevent edge clipping.

### Water ripple effect
`ripple` enables a water distortion effect on the reflection using an inline SVG filter with `feTurbulence` + `feDisplacementMap`. Each instance gets a unique filter ID via `useId()`. Configuration:
- `rippleStrength` (1-50, default 4) — displacement map scale
- `rippleFrequency` (default 0.01) — turbulence base frequency
- `rippleSpeed` (seconds, default 3) — SVG `<animate>` duration (0 = static)

### Blur without edge clipping
The reflection uses `padding` + negative `margin` to compensate for `filter: blur()` edge clipping. The padding size is `blur radius + 2px` safety margin, set via `--reflection-blur-padding`.

### Nothing widens the page
The shadow is an element with `contain: layout` whose `::after` is scaled, and the box with the padding (`.copy`) is inside `.reflection`, which has `contain: layout` too: what they paint outside is not scrollable. Check it in the story `NarrowPage` at 360px: `document.documentElement.scrollWidth` must be 360, in the three engines. jsdom has no layout, so no test covers it.

jsdom doesn't group radio buttons as a browser does either: after a change to `restoreRadios`, check in the three engines that a default choice inside a `Reflection` is still chosen at mount, in StrictMode and in a tab that was hidden and is back.

### Dark mode shadow
`shadowColor="auto"` uses CSS `light-dark()` to switch between black (light) and white (dark) shadow colors.

### Accessibility
- Reflection div: `aria-hidden="true"`, `role="presentation"`
- The copy is always `inert`; `disableChildren` is accepted and does nothing
- `separate-copy.ts`: an `id` of the original is taken off the copy, and the fields of the copy belong to an empty form of their own (no double submit, no shared radio group). A `MutationObserver` keeps it so, because React writes the attributes of new elements again
- `@media (prefers-reduced-motion: reduce)`: disables blur filter and animation

### CSS custom properties
- **Root**: `--shadow-offset`, `--shadow-opacity`, `--shadow-blur`, `--shadow-color`, `--shadow-scale-x`, `--shadow-scale-y`, `--shadow-size`
- **Reflection**: `--reflection-distance` (responsive), `--reflection-opacity` (responsive), `--reflection-start`, `--reflection-end`, `--reflection-stretch`, `--reflection-blur` (responsive), `--reflection-blur-padding` (derived from blur, also responsive)
- **Root** (additional): `--shadow-size` (responsive)

## Testing
Jest with `jsdom`, `esbuild-jest` transform, CSS mocked via `identity-obj-proxy`. Tests use `@mantine-tests/core` render helper.

## Ecosystem
This repo is part of the Mantine Extensions ecosystem, derived from the `mantine-base-component` template. See the workspace (the parent directory) for:
- Development checklist and cross-cutting patterns (compound components, responsive CSS, GitHub sync): the workspace's `.claude/rules/component-development.md`, which loads with this repo's files
- Update packages workflow: the workspace's `fleet-maintenance` skill
- Release process: the workspace's `/release` command
