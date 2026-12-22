# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Vietnamese school students at a school "problem fair" booth, playing on their own phones after scanning a QR code, standing, one-handed, in a bright hall or schoolyard. Sessions are short (a 20-45 second round).

## Product Purpose
Teach which bin each kind of waste goes into, including what the plastic numbers 1-7 mean, and collect per-student accuracy so the booth can show first-play versus later-play results.

## Capabilities and Constraints
30s challenge with three levels; drag or tap to sort into 4 bins (recycle, organic, inorganic, e-waste); litter pick-up mode unlocked after one challenge; result screen with mistake review; plastic code lookup and quiz; student ID login; Google Sheet reporting; Vietnamese and English; light and dark; React 19 + Vite + Tailwind CSS v4; served at /game/.

## Brand Commitments
Name "Trạm Giải Pháp: Phân Loại Tốc Độ". The user asked to keep their chosen elements: EN/VI and day/night switches, wave start button, leaf pick-up button, MHS button and login card. They also ticked "nothing needs keeping"; treated here as: keep those behaviours, restyle freely into one system. No neon.

## Evidence on Hand
65 waste items with hints (src/data/wasteItems.js), plastic facts (src/data/plasticInfo.js), bin artwork (src/components/SvgAssets.jsx). No sponsor logos, prizes or partner claims; do not invent any.

## Product Principles
- One obvious next action per screen.
- One visual system for every control.
- Play should feel like a game, not a form.
- Never claim environmental facts that are not in the data.

## Accessibility & Inclusion
Touch targets at least 44px, zoom allowed, no drag-only actions, reduced motion respected.
