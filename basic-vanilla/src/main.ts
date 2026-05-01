import '@la-trace/map-sdk/style.css';
import {
  createLaTraceMap,
  type Pin,
  type Shape,
  laTracePoiPin,
} from '@la-trace/map-sdk';

const logEl = document.getElementById('log') as HTMLPreElement;
const detailsEl = document.getElementById('details') as HTMLDivElement;

function log(line: string): void {
  const stamp = new Date().toLocaleTimeString();
  logEl.textContent = `[${stamp}] ${line}\n` + logEl.textContent;
}
function showDetails(title: string, body: string): void {
  detailsEl.innerHTML = `<strong>${title}</strong>${body}`;
  detailsEl.style.display = 'block';
}

const map = createLaTraceMap({
  container: '#map',
  apiKey: 'demo-latrace-key',
  basemap: 'plan',
  center: [2.3522, 48.8566],
  zoom: 5,
  pins: {
    markerExclusionRadiusPx: 30,
    minMarkerZoom: 4.5,
    maxCirclePoints: 800,
    circleColor: '#1f4ed8',
  },
});

// =========================================================================
// Events — every public event emitted by the SDK is logged here so a
// developer can audit which hooks are available.
// =========================================================================
map.on('ready', () => log('► ready'));

// Pin events.
map.on('pin:click', ({ pin, lngLat }) => {
  log(`► pin:click ${pin.label ?? pin.id} @ ${lngLat[0].toFixed(3)},${lngLat[1].toFixed(3)}`);
  showDetails(pin.label ?? pin.id, `score=${pin.score ?? 0} · ${pin.lat.toFixed(4)}, ${pin.lng.toFixed(4)}`);
  map.setActivePins([pin.id]);
});
map.on('pin:mouseenter', ({ pin }) => log(`► pin:mouseenter ${pin.label ?? pin.id}`));
map.on('pin:mouseleave', ({ pin }) => log(`► pin:mouseleave ${pin.label ?? pin.id}`));

// Track events.
map.on('track:click', ({ track, lngLat }) =>
  log(`► track:click ${track.id} @ ${lngLat[0].toFixed(3)},${lngLat[1].toFixed(3)}`),
);
map.on('track:mouseenter', ({ track }) => {
  log(`► track:mouseenter ${track.id}`);
  if (track.id === TRACK_ID)
    map.updateTrack({ id: TRACK_ID, geometry: trackGeometry(), color: '#ffffff', width: 7 });
});
map.on('track:mouseleave', ({ track }) => {
  log(`► track:mouseleave ${track.id}`);
  if (track.id === TRACK_ID)
    map.updateTrack({ id: TRACK_ID, geometry: trackGeometry(), color: '#d1f453', width: 5 });
});

// Shape events.
map.on('shape:click', ({ shape, lngLat }) =>
  log(`► shape:click ${shape.id} @ ${lngLat[0].toFixed(3)},${lngLat[1].toFixed(3)}`),
);
map.on('shape:mouseenter', ({ shape }) => {
  log(`► shape:mouseenter ${shape.id}`);
  map.updateShape({ ...shape, fillOpacity: 0.5 });
});
map.on('shape:mouseleave', ({ shape }) => {
  log(`► shape:mouseleave ${shape.id}`);
  map.updateShape({ ...shape, fillOpacity: 0.25 });
});

// Map-level events. Continuous map:move/map:zoom would flood the log so we
// only log the *end* variants, plus single canvas clicks.
map.on('map:click', ({ lngLat, point }) =>
  log(`► map:click @ ${lngLat[0].toFixed(3)},${lngLat[1].toFixed(3)} (px ${point.x},${point.y})`),
);
map.on('map:moveend', ({ center, zoom, bearing, pitch }) =>
  log(`► map:moveend center=${center[0].toFixed(2)},${center[1].toFixed(2)} z=${zoom.toFixed(1)} bearing=${bearing.toFixed(0)}° pitch=${pitch.toFixed(0)}°`),
);
map.on('map:zoomend', ({ zoom }) => log(`► map:zoomend z=${zoom.toFixed(2)}`));

// Configuration events.
map.on('basemap:change', ({ basemap }) => log(`► basemap:change → ${basemap}`));
map.on('terrain3d:change', ({ enabled }) => log(`► terrain3d:change → ${enabled ? 'on' : 'off'}`));
map.on('activepins:change', ({ ids }) => log(`► activepins:change → [${ids.join(', ') || '∅'}]`));

// =========================================================================
// Pins datasets
// =========================================================================

// 1) LaTrace typed POIs — droplet markers with palette + icon for free.
const featuredTyped: Pin[] = [
  laTracePoiPin({ id: 'eiffel',     lat: 48.8584, lng: 2.2945,  score: 100, label: 'Tour Eiffel',         type: 'Monument' }),
  laTracePoiPin({ id: 'louvre',     lat: 48.8606, lng: 2.3376,  score: 95,  label: 'Louvre',              type: 'Museum' }),
  laTracePoiPin({ id: 'sacre',      lat: 48.8867, lng: 2.3431,  score: 90,  label: 'Sacré-Cœur',          type: 'Church' }),
  laTracePoiPin({ id: 'versailles', lat: 48.8049, lng: 2.1204,  score: 85,  label: 'Versailles',          type: 'Castle' }),
  laTracePoiPin({ id: 'mtsm',       lat: 48.6361, lng: -1.5115, score: 92,  label: 'Mont-Saint-Michel',   type: 'Monument' }),
  laTracePoiPin({ id: 'cmbr',       lat: 47.6160, lng: 1.5170,  score: 80,  label: 'Chambord',            type: 'Castle' }),
  laTracePoiPin({ id: 'mars-nd',    lat: 43.2842, lng: 5.3713,  score: 88,  label: 'Notre-Dame',          type: 'Church' }),
  laTracePoiPin({ id: 'dune',       lat: 44.5882, lng: -1.2148, score: 70,  label: 'Dune du Pilat',       type: 'Beach' }),
];

// 2) Custom markerHtml — the consumer ships their own HTML + their own
//    hover/active styles. The SDK applies nothing.
function customStarMarker(color: string): { html: string; emphasized: string } {
  const star = (size: number, fill: string) => `
    <svg width="${size}" height="${size}" viewBox="0 0 24 24" style="overflow:visible">
      <path d="M12 2 14.9 8.6 22 9.3 16.7 14.1 18.2 21.1 12 17.4 5.8 21.1 7.3 14.1 2 9.3 9.1 8.6Z"
            fill="${fill}" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>
    </svg>`;
  return {
    html: `<div class="poc-star-pin" style="display:block;cursor:pointer">${star(28, color)}</div>`,
    emphasized: `<div class="poc-star-pin poc-star-pin--active" style="display:block;cursor:pointer;animation:pocPulse 1.2s ease-in-out infinite">${star(34, color)}</div>`,
  };
}

const events: Pin[] = Array.from({ length: 12 }, (_, i) => {
  const star = customStarMarker('#dc2626');
  return {
    id: `event-${i}`,
    lat: 45 + Math.random() * 4,
    lng: 0 + Math.random() * 6,
    score: 60,
    label: `Événement ${i + 1}`,
    circleColor: '#dc2626',
    anchor: 'center',
    markerHtml: star.html,
    markerHtmlEmphasized: star.emphasized,
  };
});

const outdoors: Pin[] = Array.from({ length: 12 }, (_, i) => {
  const star = customStarMarker('#15803d');
  return {
    id: `outdoor-${i}`,
    lat: 43 + Math.random() * 5,
    lng: 4 + Math.random() * 4,
    score: 55,
    label: `Sortie nature ${i + 1}`,
    circleColor: '#15803d',
    anchor: 'center',
    markerHtml: star.html,
    markerHtmlEmphasized: star.emphasized,
  };
});

// 3) Generic "dots" — every random pin still ships its own markerHtml so the
//    "click a dot → it becomes the active marker" pattern works in both
//    modes. The default visual is a colored disc (matches circleColor),
//    the emphasized variant is the same disc enlarged with a halo.
function dotMarker(color: string): { html: string; emphasized: string } {
  const base = (size: number, ring: string) =>
    `<div class="poc-dot-pin" style="display:block;width:${size}px;height:${size}px;border-radius:50%;background:${color};box-sizing:border-box;border:2px solid #fff;${ring};cursor:pointer;"></div>`;
  return {
    html: base(14, 'box-shadow:0 1px 3px rgba(0,0,0,0.35)'),
    emphasized: base(
      20,
      `box-shadow:0 0 0 4px ${color}55, 0 2px 6px rgba(0,0,0,0.4);animation:pocPulse 1.2s ease-in-out infinite`,
    ),
  };
}

function randomFrenchDots(n: number): Pin[] {
  return Array.from({ length: n }, (_, i) => {
    const color = '#1f4ed8';
    const m = dotMarker(color);
    return {
      id: `dot-${i}`,
      lat: 43 + Math.random() * 8,
      lng: -4 + Math.random() * 12,
      score: Math.floor(Math.random() * 50),
      label: `Dot #${i}`,
      circleColor: color,
      anchor: 'center',
      markerHtml: m.html,
      markerHtmlEmphasized: m.emphasized,
    };
  });
}
const dots = randomFrenchDots(250);

// 4) The same 250 base coords, but each pin is wrapped as a LaTrace POI
//    droplet with a category. Used in "POI typés" mode so every dot is
//    associated with a typed marker — no nu cercle when you click.
const TYPED_CATEGORIES = [
  'Bakery', 'Cafe', 'Restaurant', 'Bar', 'Hotel', 'Camping', 'Hiking',
  'Beach', 'Cave', 'Castle', 'Church', 'Museum', 'Monument',
  'Bicycle', 'BikeRental', 'River', 'Lake', 'Cheese',
] as const;
const dotsTyped: Pin[] = dots.map((d, i) =>
  laTracePoiPin({
    ...d,
    type: TYPED_CATEGORIES[i % TYPED_CATEGORIES.length],
  }),
);

// "events" and "outdoors" promoted to LaTrace types as well, for the
// typed-mode demo.
const eventsTyped: Pin[] = events.map((e) =>
  laTracePoiPin({
    id: e.id,
    lat: e.lat,
    lng: e.lng,
    score: e.score,
    label: e.label,
    circleColor: e.circleColor,
    type: 'Event',
  }),
);
const outdoorsTyped: Pin[] = outdoors.map((o) =>
  laTracePoiPin({
    id: o.id,
    lat: o.lat,
    lng: o.lng,
    score: o.score,
    label: o.label,
    circleColor: o.circleColor,
    type: 'Hiking',
  }),
);

let typedMode = false;
function reloadPins(): void {
  map.clearPins();
  map.clearActivePins();
  detailsEl.style.display = 'none';
  const pins = typedMode
    ? [...featuredTyped, ...eventsTyped, ...outdoorsTyped, ...dotsTyped]
    : [...events, ...outdoors, ...dots];
  map.addPins(pins);
}
reloadPins();

// =========================================================================
// Header buttons
// =========================================================================
const TRACK_ID = 'paris-cote-azur';
let trackVisible = false;

function trackGeometry() {
  return {
    type: 'LineString' as const,
    coordinates: [
      [2.3522, 48.8566],
      [3.0573, 47.323],
      [4.8357, 45.764],
      [4.8357, 45.184],
      [5.3698, 43.2965],
      [7.2619, 43.7102],
    ],
  };
}

document.querySelector('[data-action="toggle-track"]')?.addEventListener('click', (e) => {
  if (trackVisible) {
    map.removeTrack(TRACK_ID);
    log('tracé masqué');
  } else {
    map.addTrack({ id: TRACK_ID, color: '#d1f453', width: 5, geometry: trackGeometry() });
    log('tracé affiché — survole-le');
  }
  trackVisible = !trackVisible;
  (e.currentTarget as HTMLButtonElement).setAttribute('aria-pressed', String(trackVisible));
});

document.querySelector('[data-action="toggle-typed"]')?.addEventListener('click', (e) => {
  typedMode = !typedMode;
  reloadPins();
  (e.currentTarget as HTMLButtonElement).setAttribute('aria-pressed', String(typedMode));
  log(typedMode ? 'mode → POI typés LaTrace uniquement' : 'mode → étoiles custom + dots');
});

let shapesVisible = false;
const SHAPES: Shape[] = [
  { kind: 'rectangle', id: 'rect-paris', sw: [2.224, 48.815], ne: [2.469, 48.902],
    fillColor: '#1f4ed8', strokeColor: '#1f4ed8', fillOpacity: 0.25 },
  { kind: 'circle', id: 'circle-lyon', center: [4.8357, 45.764], radiusMeters: 8000,
    fillColor: '#dc2626', strokeColor: '#dc2626', fillOpacity: 0.25 },
  { kind: 'polygon', id: 'poly-bretagne',
    rings: [[[-4.7, 48.4], [-1.5, 48.5], [-1.5, 47.8], [-3.0, 47.5], [-4.7, 48.0]]],
    fillColor: '#15803d', strokeColor: '#15803d', fillOpacity: 0.25 },
];
document.querySelector('[data-action="toggle-shapes"]')?.addEventListener('click', (e) => {
  if (shapesVisible) {
    map.clearShapes();
    log('formes masquées');
  } else {
    SHAPES.forEach((s) => map.addShape(s));
    log('formes affichées — survole-les');
  }
  shapesVisible = !shapesVisible;
  (e.currentTarget as HTMLButtonElement).setAttribute('aria-pressed', String(shapesVisible));
});

document.querySelector('[data-action="fit-paris"]')?.addEventListener('click', () => {
  map.fitBounds([[2.224, 48.815], [2.469, 48.902]], 60);
  log('fitBounds → Paris (programmatique)');
});
document.querySelector('[data-action="fly-marseille"]')?.addEventListener('click', () => {
  map.flyTo({ center: [5.3698, 43.2965], zoom: 11, duration: 2000 });
  log('flyTo → Marseille (programmatique)');
});
document.querySelector('[data-action="locate"]')?.addEventListener('click', () => {
  map.triggerGeolocate();
  log('géolocalisation demandée — accepte la permission du navigateur');
});
document.querySelector('[data-action="clear-active"]')?.addEventListener('click', () => {
  map.clearActivePins();
  detailsEl.style.display = 'none';
  log('sélection effacée');
});

// Inject the keyframes for the demo's custom emphasized animation. The SDK
// itself doesn't provide hover/active styles for custom markers — that's
// the consumer's responsibility.
const style = document.createElement('style');
style.textContent = `
@keyframes pocPulse {
  0%   { transform: scale(1);   filter: drop-shadow(0 0 0 rgba(220,38,38,0.0)); }
  50%  { transform: scale(1.15); filter: drop-shadow(0 0 8px rgba(220,38,38,0.6)); }
  100% { transform: scale(1);   filter: drop-shadow(0 0 0 rgba(220,38,38,0.0)); }
}
.poc-star-pin:hover { transform: scale(1.1); transition: transform 120ms ease; }
`;
document.head.appendChild(style);
