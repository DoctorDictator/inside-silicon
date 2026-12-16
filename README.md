# Inside Silicon

A full-screen continuous descent from a computer to the nucleus of silicon-28. Scroll to shrink; the camera and soft optical transitions share one progress controller. There are no tutorials, laboratory pages, cards or chapter sections.

## Visual journey

Computer → motherboard → CPU socket → processor package → silicon die → core and cache → metal interconnect stack → standard cells → FinFET transistor → diamond-cubic silicon crystal → stylized electron probability cloud → silicon-28 nucleus.

Procedural textures, instanced microgeometry, layered wiring, animated signal pulses, cutaway transistor gates and particle effects are generated in the browser using Three.js and GSAP. The Canvas fallback is a simplified visual interpretation. The scale sizes are illustrative orders of magnitude, not a physically calibrated microscope. The transistor is a conceptual FinFET cutaway; electron density is artistic, not a computed orbital. The nucleus depicts 14 protons and 14 neutrons schematically.

## Development

```sh
npm install
npm test
npm run dev
npm run build
npx playwright install chromium
npm run test:e2e
```

Tests cover all twelve procedural scenes, navigation, boundary blending, the Canvas fallback, and the WebGL path in software Chromium. GitHub Actions publishes the production build to GitHub Pages after checks pass.

[Live site](https://doctordictator.github.io/inside-silicon/)

## Cinematography

The renderer uses a procedurally generated reflection environment, depth-aware lens sampling, shadow maps, HDR render targets and camera poses that move from oblique views into a common focal point. A 115-second optional automatic descent can be interrupted with the mouse wheel, touch or keyboard. WebGL smoke tests save screenshots of all twelve worlds and check for visible pixel variation.
