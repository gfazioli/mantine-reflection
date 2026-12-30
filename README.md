# Mantine Reflection Component

<img alt="Mantine Reflection" src="https://mantine-extensions.vercel.app/images/mantine-reflection.jpeg" />

<div align="center">

  [![NPM version](https://img.shields.io/npm/v/%40gfazioli%2Fmantine-reflection?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-reflection)
  [![NPM Downloads](https://img.shields.io/npm/dm/%40gfazioli%2Fmantine-reflection?style=for-the-badge)](https://www.npmjs.com/package/@gfazioli/mantine-reflection)
  [![NPM Downloads](https://img.shields.io/npm/dy/%40gfazioli%2Fmantine-reflection?style=for-the-badge&label=%20&color=f90)](https://www.npmjs.com/package/@gfazioli/mantine-reflection)
  [![NPM License](https://img.shields.io/npm/l/%40gfazioli%2Fmantine-reflection?style=for-the-badge)](https://github.com/gfazioli/mantine-flip/blob/master/LICENSE)

---

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

<div align="center">
  <p><img src="https://raw.githubusercontent.com/gfazioli/gfazioli/master/glancecard/mantine-reflection.svg" width="880" alt="mantine-reflection at a glance, refreshed daily: commits, releases, stars, issues and pull requests, a year of commit activity, the weekly rhythm, languages, latest commits and releases, contributors" /><br>
  <sub>Made with <a href="https://github.com/gfazioli/glancecard">glancecard</a> · refreshed daily</sub></p>
</div>

## Overview

This component is created on top of the [Mantine](https://mantine.dev/) library.
It requires **Mantine 9.x** and **React 19**.

[Mantine Reflection](https://gfazioli.github.io/mantine-reflection/) adds a mirrored reflection effect to any React component or image.

## Video tutorial

[![Add a water reflection to your page | Mantine Extensions Tutorial 29](https://i.ytimg.com/vi/A8E6OdHxIro/maxresdefault.jpg)](https://www.youtube.com/watch?v=A8E6OdHxIro)

**Add a water reflection to your page** (2:33): install Reflection, make room for the water below a boat, put the boat inside Reflection, turn the shadow off, set how strong the reflection is and where it fades, make the water move with ripple, change the boat from the state, and know when a still reflection is the better one. More in the [Mantine Extensions Tutorials](https://www.youtube.com/playlist?list=PLdYqZHmBU1Bk) playlist.

## Features

- 🪞 **Reflection effect**: Mirror any React children with configurable opacity, blur, stretch, and gradient fade
- 🎨 **Shadow system**: Independent shadow controls (offset, opacity, blur, color, scaleX/Y, size)
- 🌗 **Dark mode shadow**: `shadowColor="auto"` for automatic light/dark theme adaptation via CSS `light-dark()`
- 📱 **Responsive**: `reflectionDistance`, `reflectionOpacity`, `reflectionBlur`, and `shadowSize` support Mantine breakpoint objects via CSS media queries (no React re-renders)
- 🌊 **Water ripple effect**: Animated water distortion via SVG filters (`ripple`, `rippleStrength`, `rippleFrequency`, `rippleSpeed`, `rippleOctaves`, `rippleSeed`)
- 🔍 **Blur without clipping**: `reflectionBlur` automatically adds padding to prevent edge artifacts
- 🔒 **A picture, not a second page**: the copy can't be used, repeats no `id` and is left out of your forms
- ♿ **Accessible**: The reflection is always `inert` and `aria-hidden` and respects `prefers-reduced-motion`
- 🎨 **Styles API**: Full Mantine Styles API support
- 📦 **TypeScript**: Full type safety out of the box

> [!note]
>
> → [Demo and Documentation](https://gfazioli.github.io/mantine-reflection/) → [More Mantine Components](https://mantine-extensions.vercel.app/)

## Installation

```sh
npm install @gfazioli/mantine-reflection
```
or 

```sh
yarn add @gfazioli/mantine-reflection
```

After installation import package styles at the root of your application:

```tsx
import '@gfazioli/mantine-reflection/styles.css';
```

## Usage

```tsx
import { Reflection } from '@gfazioli/mantine-reflection';

function Demo() {
  return (
    <Reflection>
      <img
        width={150}
        style={{ display: 'block', borderRadius: '50%' }}
        alt="test"
        src="https://raw.githubusercontent.com/mantinedev/mantine/master/.demo/images/bg-1.png"
      />
    </Reflection>
  );
}
```
## Sponsor

<div align="center">

[<kbd> <br/> ❤️ If this component has been useful to you or your team, please consider becoming a sponsor <br/> </kbd>](https://github.com/sponsors/gfazioli?o=esc)

</div>

Your support helps me:

- Keep the project actively maintained with timely bug fixes and security updates	
- Add new features, improve performance, and refine the developer experience	
- Expand test coverage and documentation for smoother adoption	
- Ensure long‑term sustainability without relying on ad hoc free time	
- Prioritize community requests and roadmap items that matter most

Open source thrives when those who benefit can give back—even a small monthly contribution makes a real difference. Sponsorships help cover maintenance time, infrastructure, and the countless invisible tasks that keep a project healthy.

Your help truly matters.

💚 [Become a sponsor](https://github.com/sponsors/gfazioli?o=esc) today and help me keep this project reliable, up‑to‑date, and growing for everyone.
