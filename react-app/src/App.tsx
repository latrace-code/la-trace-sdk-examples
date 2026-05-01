import { useEffect, useMemo, useRef, useState } from 'react';
import '@la-trace/map-sdk/style.css';
import { LaTraceMapView, type Poi } from './LaTraceMapView';

const MONUMENTS: Poi[] = [
  { id: 'eiffel',     lat: 48.8584, lng: 2.2945,  label: 'Tour Eiffel',         type: 'Monument' },
  { id: 'louvre',     lat: 48.8606, lng: 2.3376,  label: 'Louvre',              type: 'Museum' },
  { id: 'versailles', lat: 48.8049, lng: 2.1204,  label: 'Versailles',          type: 'Castle' },
  { id: 'mtsm',       lat: 48.6361, lng: -1.5115, label: 'Mont-Saint-Michel',   type: 'Monument' },
  { id: 'chambord',   lat: 47.6160, lng: 1.5170,  label: 'Chambord',            type: 'Castle' },
  { id: 'mars-nd',    lat: 43.2842, lng: 5.3713,  label: 'Notre-Dame',          type: 'Church' },
  { id: 'pilat',      lat: 44.5882, lng: -1.2148, label: 'Dune du Pilat',       type: 'Beach' },
];

export function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = useMemo(
    () => MONUMENTS.find((m) => m.id === selectedId) ?? null,
    [selectedId],
  );

  return (
    <div style={styles.app}>
      <aside style={styles.sidebar}>
        <h1 style={styles.title}>French monuments</h1>
        <ul style={styles.list}>
          {MONUMENTS.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                onClick={() => setSelectedId(m.id)}
                style={{
                  ...styles.listButton,
                  ...(selectedId === m.id ? styles.listButtonActive : null),
                }}
              >
                <strong>{m.label}</strong>
                <span style={styles.listSubtitle}>{m.type}</span>
              </button>
            </li>
          ))}
        </ul>
        {selected && (
          <div style={styles.details}>
            <h2 style={styles.detailsTitle}>{selected.label}</h2>
            <p style={styles.detailsBody}>
              {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)} ·{' '}
              <em>{selected.type}</em>
            </p>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              style={styles.clearButton}
            >
              Clear selection
            </button>
          </div>
        )}
      </aside>
      <main style={styles.mapWrap}>
        <LaTraceMapView
          apiKey="demo-react-key"
          pois={MONUMENTS}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  app: {
    display: 'grid',
    gridTemplateColumns: '320px 1fr',
    height: '100vh',
    margin: 0,
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  sidebar: {
    padding: 16,
    background: '#0d1d27',
    color: '#fcfbfb',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    overflowY: 'auto',
  },
  title: { margin: 0, fontSize: 18, fontWeight: 700 },
  list: { listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 4 },
  listButton: {
    display: 'flex',
    flexDirection: 'column',
    width: '100%',
    textAlign: 'left',
    padding: '8px 10px',
    border: '1px solid rgba(255,255,255,0.12)',
    background: 'transparent',
    color: '#fcfbfb',
    borderRadius: 8,
    cursor: 'pointer',
  },
  listButtonActive: {
    background: '#1f4ed8',
    borderColor: '#1f4ed8',
  },
  listSubtitle: { fontSize: 11, opacity: 0.7 },
  details: {
    marginTop: 'auto',
    padding: 12,
    background: 'rgba(255,255,255,0.06)',
    borderRadius: 8,
  },
  detailsTitle: { margin: 0, fontSize: 14, fontWeight: 700 },
  detailsBody: { margin: '4px 0 8px', fontSize: 12, opacity: 0.8 },
  clearButton: {
    padding: '4px 8px',
    border: 0,
    borderRadius: 4,
    background: '#d1f453',
    color: '#0d1d27',
    fontSize: 12,
    cursor: 'pointer',
  },
  mapWrap: { position: 'relative' },
};
