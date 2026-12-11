# RETURNIQ — Cinematic 3D Human Story Loading Experience Report

**Project:** RETURNIQ (AI-Powered Return Intelligence Platform)  
**Team:** UV ENGINEERS (`ZE2K26152`) — Bannari Amman Institute of Technology  
**Event:** ZENITH'26 — RT-02 (Returns Fraud vs. Genuine Grievance Sorter)  
**Live Frontend:** https://rt-02-website.vercel.app/  
**Live Backend:** https://rt02-website.onrender.com/  

---

## 1. Six-Scene Human Story Sequence

1. **Scene 01 — `ORDER PLACED` (`ShoppingScene.tsx`):** Stylized 3D shopper at desk with laptop; champagne-gold parcel travels along an arc trail.
2. **Scene 02 — `GENUINE CUSTOMER GRIEVANCE` (`GenuineReturnScene.tsx`):** Shopper inspects delivered garment, discovers a fit/defect issue, and packs an honest return.
3. **Scene 03 — `POTENTIAL RETURN POLICY MISUSE` (`MisuseScenarioScene.tsx`):** Respectful, non-accusatory illustrative wardrobing scenario distinguished by event archway and motion path.
4. **Scene 04 — `REQUESTS ENTER RETURNIQ` (`NeuralAnalysisScene.tsx`):** Both parcels converge into the central Champagne Gold + Deep Charcoal 3D neural core.
5. **Scene 05 — `AI ANALYSIS` (`NeuralAnalysisScene.tsx`):** Dual data streams (`STRUCTURED DATA` + `CUSTOMER TEXT`) with sequential pipeline labels (`COLLECTING INFORMATION` → `APPLYING DECISION POLICY`) and zero fake percentages.
6. **Scene 06 — `INTELLIGENCE BEHIND EVERY RETURN.` (`DecisionOutputScene.tsx`):** Refined three-way decision pillars and cards (`AUTO-APPROVE #278768`, `INSPECT #C18A35`, `ESCALATE #C34D4D`).

---

## 2. Components & Architecture

- `frontend/src/components/loading/ReturnIQLoadingScreen.tsx` — Accessible (`role="status"`, `aria-live="polite"`) fullscreen & compact loader with skip/enter button and interactive scene stepper.
- `frontend/src/components/loading/LoadingScene3D.tsx` — Single lazy-loaded Three.js WebGL miniature world with `ResizeObserver`, `prefers-reduced-motion` + WebGL error fallback to static SVG illustrations, and full `.dispose()` cleanup.
- `frontend/src/components/loading/LoadingProgress.tsx` — Champagne-gold progress line and scene stepper dots.
- `frontend/src/components/StartupStoryProvider.tsx` — Non-blocking once-per-session startup initialization (`sessionStorage` + `/api/health` warm ping, auto-dismissing in 1.6s) plus `useReturnIQStory()` context so judges can replay via `WATCH 3D STORY` on `/`.
- `frontend/src/app/loading.tsx` — Lightweight contextual route-transition loader.

---

## 3. Verification Results

- **TypeScript (`npx.cmd tsc --noEmit`):** Passed (`0` errors).
- **ESLint (`npm.cmd run lint`):** Passed (`0` warnings, `0` errors).
- **Next.js Production Build (`npm.cmd run build`):** Passed (`13/13` static & dynamic routes).
- **Backend Pytest (`py -m pytest -v`):** `9 passed, 1 warning` (`StarletteDeprecationWarning` from `fastapi.testclient`).
- **Remaining Notes:** Local browser visual test of the 6-scene modal was canceled before completion; please verify `"WATCH 3D STORY"` on the live URL.
