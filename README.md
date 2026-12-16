# Inside Silicon

A continuous, scroll-driven visual descent from a computer into the nucleus of a silicon-28 atom. The homepage is a single full-viewport scene rather than a page of explanatory sections. A GSAP-controlled progress value drives camera movement and radial transitions between nine procedural Three.js worlds.

## Journey

Computer → motherboard → processor package → silicon die → metal interconnects → transistor → diamond-cubic silicon lattice → stylized electron probability cloud → silicon-28 nucleus (14 protons, 14 neutrons).

The visual models are schematic, with deliberately rescaled geometry between worlds to make the descent legible; this is not a physically accurate microscope or quantum-mechanical simulation. Electron density is an artistic approximation, not a computed silicon orbital. The canvas fallback uses a lower-detail 2D interpretation. Reduced-motion mode disables inertial motion and time-driven animation.

## Optional laboratory

Open `?lab=1` to access the previous interactive logic, ALU, pipeline, memory and architecture experiments. The main descent is independent of the lab.

## Run

```sh
npm install
npm run dev
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

GitHub Actions builds, tests and deploys the site to GitHub Pages. No external assets, APIs, or backend are needed.

[Live website](https://doctordictator.github.io/inside-silicon/)
