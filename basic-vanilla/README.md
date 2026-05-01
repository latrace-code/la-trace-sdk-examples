# basic-vanilla

End-to-end demo of `@la-trace/map-sdk`, in plain TypeScript + Vite.

Showcases:

- 3 datasets of pins side by side (LaTrace typed POIs, custom HTML
  markers with their own pulsing animation, plain dots without
  `markerHtml`).
- Toggle between the "default" mode (mixed pins) and the "POI typés"
  mode where every pin is wrapped as a LaTrace droplet from one of the
  179 categories.
- Tracks (with hover-to-thicken interaction).
- Shapes (rectangle, circle, polygon — hover changes opacity).
- Camera methods (`flyTo`, `fitBounds`, `triggerGeolocate`).
- Active pin selection on click (`setActivePins`).
- Live console logging of every public event the SDK emits.

## Run

```bash
pnpm install   # or npm install / yarn
pnpm dev       # or npm run dev / yarn dev
```

Open http://localhost:5173.

## Files

- `index.html` — minimal scaffold with a header (control buttons), the
  map container, a details panel, and a log overlay.
- `src/main.ts` — the entire integration code (single file, 200 lines).
