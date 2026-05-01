# tracking-trip

Animation of a moving point along a polyline track — the typical
"replay a hike / a trip" UX. Showcases:

- `addTrack` to render the route polyline.
- A custom HTML marker (the red dot) moved along the track via repeated
  `addPin` calls with the same id.
- `setActivePins([hikerId])` to keep the marker visible at every zoom.
- `flyTo` with a short duration to softly follow the hiker.
- Distance + interpolation math (haversine on each segment, linear
  interpolation between vertices).
- A scrubber `<input type="range">` to manually seek along the route.

## Run

```bash
pnpm install   # or npm install / yarn
pnpm dev       # or npm run dev / yarn dev
```

Open http://localhost:5175.

## Adapt to your data

The synthetic track is hardcoded in `TRACK_COORDS` (Corsica-ish
polyline). For real data, plug a GPX-to-GeoJSON converter such as
[`@tmcw/togeojson`](https://github.com/placemark/togeojson):

```ts
import { gpx } from '@tmcw/togeojson';

const xml = new DOMParser().parseFromString(gpxText, 'text/xml');
const fc = gpx(xml);
const coords = (fc.features[0].geometry as GeoJSON.LineString).coordinates as LngLat[];
```

…and feed `coords` into the track + segment loop.
