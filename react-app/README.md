# react-app

Minimal React integration of `@la-trace/map-sdk`. Demonstrates the
recommended pattern: own the `LaTraceMap` instance for the lifetime of a
component, sync pins + active selection in dedicated `useEffect`s, and
forward events back to React state.

## Files

- `src/main.tsx` — React entry.
- `src/App.tsx` — top-level layout: a sidebar that lists 7 monuments and
  drives the selected pin via React state.
- `src/LaTraceMapView.tsx` — the reusable wrapper component. Worth reading
  if you want to drop the SDK into your own React codebase.

## Run

```bash
pnpm install   # or npm install / yarn
pnpm dev       # or npm run dev / yarn dev
```

Open http://localhost:5174.

## What to look for

- Click a sidebar item → the map flies to the monument and renders it
  with the LaTrace droplet + pulsing emphasized animation
  (`map.setActivePins(...)`).
- Click a pin on the map → the sidebar updates (`pin:click` → `onSelect`).
- Click anywhere else on the map → the selection clears (`map:click`).
- Switch route / unmount the map → `map.destroy()` runs in the cleanup.

## A note on `<StrictMode>`

`<StrictMode>` is **not** used in this example. In React dev mode it
double-invokes effects, which forces the SDK to destroy and re-create the
underlying MapLibre instance within a single frame — visually identical
to a flash of an empty map. The same caveat applies to `react-map-gl`,
`react-leaflet` and most other map wrappers.

Production builds don't double-invoke effects, so you can keep
`StrictMode` enabled at the app root for the rest of your code if you
want — the trade-off only affects the dev experience for the map.
