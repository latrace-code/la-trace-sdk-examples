import '@la-trace/map-sdk/style.css';
import { createLaTraceMap, laTracePoiPin, type LngLat } from '@la-trace/map-sdk';

// Synthetic GR20-ish track (Corsica). Replace with the output of any
// GPX-to-GeoJSON converter (e.g. @tmcw/togeojson) to stream a real track.
const TRACK_COORDS: LngLat[] = [
  [9.5455, 41.9237],
  [9.4290, 41.8723],
  [9.3540, 41.8125],
  [9.2870, 41.7395],
  [9.2300, 41.6725],
  [9.1810, 41.6005],
  [9.1255, 41.5325],
  [9.0790, 41.4660],
  [9.0530, 41.4060],
  [9.0285, 41.3450],
  [8.9920, 41.2845],
  [8.9410, 41.2230],
  [8.8930, 41.1640],
  [8.8550, 41.1080],
];

const TRACK_ID = 'corsica-trail';
const HIKER_ID = 'hiker';

const map = createLaTraceMap({
  container: '#map',
  apiKey: 'demo-tracking-key',
  basemap: 'topo',
  center: TRACK_COORDS[0],
  zoom: 9,
  pins: { minMarkerZoom: 0 },
});

map.on('ready', () => {
  // Lay the full route down once the map is ready.
  map.addTrack({
    id: TRACK_ID,
    color: '#1f4ed8',
    width: 4,
    geometry: { type: 'LineString', coordinates: TRACK_COORDS },
  });

  // Drop start/end POI markers.
  map.addPin(
    laTracePoiPin({
      id: 'start',
      lat: TRACK_COORDS[0][1],
      lng: TRACK_COORDS[0][0],
      label: 'Start',
      type: 'Hiking',
      score: 100,
    }),
  );
  map.addPin(
    laTracePoiPin({
      id: 'end',
      lat: TRACK_COORDS.at(-1)![1],
      lng: TRACK_COORDS.at(-1)![0],
      label: 'Finish',
      type: 'Monument',
      score: 100,
    }),
  );

  // The "hiker" — a custom HTML marker we'll move along the track.
  map.addPin({
    id: HIKER_ID,
    lat: TRACK_COORDS[0][1],
    lng: TRACK_COORDS[0][0],
    score: 200,
    anchor: 'center',
    markerHtml: `
      <div style="width:18px;height:18px;border-radius:50%;
                  background:#dc2626;border:3px solid #fff;
                  box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
  });

  // Force the hiker to render as a marker even at low zooms.
  map.setActivePins([HIKER_ID]);
});

// ---------- Distance + interpolation along the polyline ---------------------

const SEGMENTS: Array<{ from: LngLat; to: LngLat; length: number; cumStart: number }> = [];
let totalLength = 0;
for (let i = 0; i < TRACK_COORDS.length - 1; i++) {
  const from = TRACK_COORDS[i];
  const to = TRACK_COORDS[i + 1];
  const length = haversine(from, to);
  SEGMENTS.push({ from, to, length, cumStart: totalLength });
  totalLength += length;
}

function haversine(a: LngLat, b: LngLat): number {
  const R = 6371008.8;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b[1] - a[1]);
  const dLng = toRad(b[0] - a[0]);
  const lat1 = toRad(a[1]);
  const lat2 = toRad(b[1]);
  const x =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(x));
}

/** Returns the [lng, lat] at distance `d` along the route. */
function pointAtDistance(d: number): LngLat {
  if (d <= 0) return TRACK_COORDS[0];
  if (d >= totalLength) return TRACK_COORDS.at(-1)!;
  for (const seg of SEGMENTS) {
    const local = d - seg.cumStart;
    if (local <= seg.length) {
      const t = local / seg.length;
      return [
        seg.from[0] + (seg.to[0] - seg.from[0]) * t,
        seg.from[1] + (seg.to[1] - seg.from[1]) * t,
      ];
    }
  }
  return TRACK_COORDS.at(-1)!;
}

// ---------- Animation loop ---------------------------------------------------

const SPEED_M_PER_S = 8000; // 8 km/s — visible movement on a synthetic track
let progressM = 0;
let playing = false;
let lastT = 0;
let rafId = 0;

const slider = document.querySelector<HTMLInputElement>('[data-action="seek"]')!;
const stats = document.getElementById('stats') as HTMLPreElement;

function tick(now: number) {
  if (!playing) return;
  const dt = (now - lastT) / 1000;
  lastT = now;
  progressM = Math.min(totalLength, progressM + dt * SPEED_M_PER_S);
  applyProgress(progressM, /*follow=*/ true);
  if (progressM >= totalLength) {
    playing = false;
    return;
  }
  rafId = requestAnimationFrame(tick);
}

function applyProgress(distance: number, follow: boolean) {
  const ratio = distance / totalLength;
  slider.value = String(Math.round(ratio * 1000));
  const [lng, lat] = pointAtDistance(distance);
  // Move the hiker. We rebuild a Pin object via addPin (it overwrites the
  // existing one with the same id).
  map.addPin({
    id: HIKER_ID,
    lat,
    lng,
    score: 200,
    anchor: 'center',
    markerHtml: `
      <div style="width:18px;height:18px;border-radius:50%;
                  background:#dc2626;border:3px solid #fff;
                  box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
  });
  map.setActivePins([HIKER_ID]);
  if (follow) {
    map.flyTo({ center: [lng, lat], zoom: 11, duration: 250 });
  }
  stats.textContent = `${(distance / 1000).toFixed(1)} / ${(totalLength / 1000).toFixed(1)} km · ${(ratio * 100).toFixed(0)}%`;
}

document.querySelector('[data-action="play"]')?.addEventListener('click', () => {
  if (playing) return;
  playing = true;
  lastT = performance.now();
  rafId = requestAnimationFrame(tick);
});
document.querySelector('[data-action="pause"]')?.addEventListener('click', () => {
  playing = false;
  cancelAnimationFrame(rafId);
});
document.querySelector('[data-action="restart"]')?.addEventListener('click', () => {
  playing = false;
  cancelAnimationFrame(rafId);
  progressM = 0;
  applyProgress(0, /*follow=*/ true);
});
slider.addEventListener('input', () => {
  playing = false;
  cancelAnimationFrame(rafId);
  progressM = (Number(slider.value) / 1000) * totalLength;
  applyProgress(progressM, /*follow=*/ false);
});
