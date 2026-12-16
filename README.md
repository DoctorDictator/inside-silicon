# Inside Silicon

An original, browser-native, cinematic scrollytelling experience: from a motherboard to a single bit. Built with React, TypeScript, GSAP ScrollTrigger and Three.js. No backend, accounts, external media or API keys.

## Run locally

Requires Node.js 22+ and npm.

```sh
npm install
npm test
npm run dev
npm run build
npm run preview
```

The production path is `/inside-silicon/` for GitHub project Pages.

## Deployment

Open repository Settings → Pages → Build and deployment → Source → GitHub Actions. The Pages workflow builds, tests, uploads and deploys the static output on main. Once the workflow succeeds, visit https://doctordictator.github.io/inside-silicon/.

## Experience

- Procedural WebGL motherboard, package and die, with scroll-linked camera movement and a static fallback.
- Three illustrated chapters, a MOSFET concept illustration, interactive logic gates and an eight-bit binary lab.
- An executable educational accumulator CPU with instruction stepping, memory, carry and zero flags.
- Keyboard controls, responsive layout and reduced-motion handling.
- Original programmatic visuals; no proprietary game footage.

The board, chip and transistor diagrams are intentionally simplified and not physical or electrical simulations. The toy CPU is not an implementation of a commercial instruction set.

## License

Original project code: MIT (see LICENSE). Third-party dependencies retain their own licenses.

## Component-level experience (v2)

The seven principal chapters now include ten additional explorations: PCB component inspector, exploded package, die floorplan, scroll-scrubbed microscopic descent, CMOS inverter/NAND, full-adder and 8-bit ripple carry, D flip-flop with waveform trace, SRAM/DRAM cell demonstrations, direct-mapped cache and register-transfer CPU datapath. The arithmetic model is exhaustively tested for every 8-bit input pair and carry-in. All hardware illustrations are conceptual, not to scale; digital models do not simulate analog physics, real CPU timing or semiconductor fabrication.

## Architecture deep dive

The live signal trace follows the same ADD instruction and operand values from decoder to register datapath, ripple-carry adder and constituent gate network. Additional interactive labs model an eight-bit ALU with signed/unsigned flags, a five-stage in-order pipeline without forwarding, and virtual-to-physical translation through a four-entry TLB. These are explicit educational models, not cycle-accurate simulations of commercial processors. Unit tests exhaustively exercise eight-bit add/subtract flags and verify pipeline and translation behavior.
