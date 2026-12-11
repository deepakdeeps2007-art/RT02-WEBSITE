# RETURNIQ — Luxury Mechanical Neural Reactor 3D Report

**Project:** RETURNIQ (AI-Powered Return Intelligence Platform)  
**Team:** UV ENGINEERS (`ZE2K26152`) — Bannari Amman Institute of Technology  
**Event:** ZENITH'26 — RT-02 (Returns Fraud vs. Genuine Grievance Sorter)  
**Live Frontend:** https://rt-02-website.vercel.app/  
**Live Backend:** https://rt02-website.onrender.com/  

---

## 1. Replaced Geometry & Architecture (`NeuralReactor3D.tsx`)

Replaced the previous thin-wireframe sphere with a multi-layered **Luxury Mechanical Neural Reactor** sculpture framed at a three-quarter studio camera angle (`[1.35, 0.95, 4.75]`):

- **Central Intelligence Core:** Deep Charcoal (`#202724`) faceted `IcosahedronGeometry(0.76, 1)` (`MeshPhysicalMaterial` / `MeshStandardMaterial`), an internal glowing Champagne Gold (`#D9B061`) octahedron heart, and an outer smoked translucent Warm Ivory (`#F8F6F0`) glass shell (`MeshPhysicalMaterial`, `clearcoat: 0.9`).
- **Layer 1 — Sculpted Neural Framework:** Physical 3D cylindrical Champagne Gold struts (`createStrutBetween`) connecting 12 Antique Brass (`#B88A44`) vertex hubs around the core.
- **Layer 2 — Mechanical Orbital Gimbal Rings:** Three substantial machined rings (`tube: 0.042 / 0.036 / 0.028`) in Champagne Gold, Antique Brass, and Deep Charcoal with opposite-side mechanical collar blocks rotating at distinct choreographed speeds.
- **Layer 3 — Selectable Subsystems & Travelling Light Pulses:** Five interactive subsystems (`Neural Core`, `Multilingual NLP`, `Structured Data Processing`, `Probability Calibration`, `Cost-Sensitive Decision Engine`) connected via curved `TubeGeometry` conduits with smooth travelling light beads.
- **Studio Lighting (`CyberSceneCanvas.tsx`):** `HemisphereLight`, `AmbientLight`, warm `DirectionalLight` key, Champagne Gold rim light, smooth drag-to-rotate with gentle auto-return, zoom controls, `ResizeObserver`, WebGL SVG fallback, `prefers-reduced-motion`, and full GPU `.dispose()`.

---

## 2. Verification Results

- **TypeScript (`npx.cmd tsc --noEmit`):** Passed (`0` errors).
- **ESLint (`npm.cmd run lint`):** Passed (`0` errors, 1 `react-hooks/exhaustive-deps` warning on `cameraPosition`).
- **Next.js Production Build (`npm.cmd run build`):** Passed (`13/13` static & dynamic routes).
- **Backend Pytest (`py -m pytest -v`):** `9 passed, 1 warning` (`StarletteDeprecationWarning` from `fastapi.testclient`).
