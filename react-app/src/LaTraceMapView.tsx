import { useEffect, useRef } from 'react';
import {
  createLaTraceMap,
  laTracePoiPin,
  type LaTraceMap,
  type LaTracePoiType,
} from '@la-trace/map-sdk';

export interface Poi {
  id: string;
  lat: number;
  lng: number;
  label: string;
  type: LaTracePoiType;
}

interface Props {
  apiKey: string;
  pois: Poi[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

/**
 * Reusable React wrapper around `LaTraceMap`. Owns the map instance for
 * the lifetime of the component, syncs the pin set + active selection on
 * each render, and forwards click events to the parent via `onSelect`.
 */
export function LaTraceMapView({ apiKey, pois, selectedId, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LaTraceMap | null>(null);
  // Keep the latest onSelect in a ref so the click handler always reads the
  // current value without re-binding on every render.
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!containerRef.current) return;
    const map = createLaTraceMap({
      container: containerRef.current,
      apiKey,
      basemap: 'plan',
      center: [2.4, 47.0],
      zoom: 5.4,
    });
    mapRef.current = map;

    const off1 = map.on('pin:click', ({ pin }) => onSelectRef.current(pin.id));
    const off2 = map.on('map:click', () => onSelectRef.current(null));

    return () => {
      off1();
      off2();
      map.destroy();
      mapRef.current = null;
    };
  }, [apiKey]);

  // Sync pins when the dataset changes.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.clearPins();
    for (const p of pois) {
      map.addPin(
        laTracePoiPin({
          id: p.id,
          lat: p.lat,
          lng: p.lng,
          label: p.label,
          type: p.type,
          score: 100,
        }),
      );
    }
  }, [pois]);

  // Sync the active selection.
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    map.setActivePins(selectedId ? [selectedId] : []);
    if (selectedId) {
      const p = pois.find((x) => x.id === selectedId);
      if (p) map.flyTo({ center: [p.lng, p.lat], zoom: 9, duration: 800 });
    }
  }, [selectedId, pois]);

  return <div ref={containerRef} style={{ width: '100%', height: '100%' }} />;
}
