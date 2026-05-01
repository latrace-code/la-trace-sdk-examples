import { createRoot } from 'react-dom/client';
import { App } from './App';

// NOTE: <StrictMode> is intentionally not used here. In dev, StrictMode
// double-mounts every effect, which forces MapLibre to be torn down and
// recreated within a single frame. The SDK destroy/recreate cycle is safe
// but not free of visual flicker. The same pattern is used by
// react-map-gl, react-leaflet and other map wrappers. Re-enable StrictMode
// in production if you want — production builds don't double-mount.
createRoot(document.getElementById('root')!).render(<App />);
