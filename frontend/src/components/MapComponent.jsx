import { useEffect, useMemo, useRef, useState } from 'react';
import { APIProvider, Map as GoogleMap, useMap, useMapsLibrary, InfoWindow, Marker as GoogleMarker } from '@vis.gl/react-google-maps';
import L from 'leaflet';

const Bangalore_CENTER = [12.9716, 77.6413];

const PRIORITY_COLORS = {
  Critical: '#B91C1C',
  High: '#D97706',
  Medium: '#0F766E',
  Low: '#176B45',
  Resolved: '#124C35',
};

function extractLatLon(c) {
  if (!c) return null;
  let lat = c.lat ?? c.latitude ?? c.common_metadata?.location?.latitude;
  let lon = c.lon ?? c.lng ?? c.longitude ?? c.common_metadata?.location?.longitude;

  if (lat == null || lon == null) {
    const loc = c.spatio_temporal_core?.location;
    if (loc) {
      lat = loc.latitude ?? loc.lat;
      lon = loc.longitude ?? loc.lon;
    }
  }
  const plat = parseFloat(lat);
  const plon = parseFloat(lon);
  if (!Number.isNaN(plat) && !Number.isNaN(plon)) return { lat: plat, lng: plon };
  return null;
}

function extractDisplay(c) {
  const status = c.status || c.common_metadata?.status || 'Pending';
  const priority = c.priority || c.priority_assessment?.priority_class || 'Medium';
  return {
    id: c.id || c.common_metadata?.report_id || 'Issue',
    title: c.title || c.normalized_input?.issue_summary || c.normalized_input?.raw_text || 'Civic Issue',
    status,
    priority,
    ward: c.ward || (c.spatio_temporal_core?.administrative_unit?.ward_id ? `Ward ${c.spatio_temporal_core.administrative_unit.ward_id}` : 'Bangalore'),
    department: c.department || c.governance_and_sla?.assigned_department || 'Municipal Dept',
  };
}

function GoogleDirectMarker({ complaint, onClick }) {
  const map = useMap();
  const markerRef = useRef(null);
  const pos = extractLatLon(complaint);

  useEffect(() => {
    if (!map || !pos || !window.google?.maps) return;
    const info = extractDisplay(complaint);
    const color = info.status === 'Resolved' ? PRIORITY_COLORS.Resolved : PRIORITY_COLORS[info.priority] || '#176B45';

    markerRef.current = new window.google.maps.Marker({
      position: pos,
      map,
      title: info.id,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        fillColor: color,
        fillOpacity: 1,
        strokeColor: '#FFFFFF',
        strokeWeight: 2,
        scale: 8,
      },
    });
    const listener = markerRef.current.addListener('click', () => onClick?.(complaint));
    return () => {
      if (markerRef.current) {
        window.google.maps.event.removeListener(listener);
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
    };
  }, [map, pos?.lat, pos?.lng]);

  return null;
}

function GoogleHeatmapLayer({ complaints }) {
  const map = useMap();
  const visualization = useMapsLibrary('visualization');
  const layerRef = useRef(null);

  useEffect(() => {
    if (!map || !visualization || !complaints.length || !window.google?.maps) return;
    const points = complaints
      .map((c) => {
        const p = extractLatLon(c);
        return p ? { location: new window.google.maps.LatLng(p.lat, p.lng), weight: 2 } : null;
      })
      .filter(Boolean);

    if (!layerRef.current) {
      layerRef.current = new visualization.HeatmapLayer({ radius: 30, opacity: 0.75 });
    }
    layerRef.current.setData(points);
    layerRef.current.setMap(map);
    return () => {
      if (layerRef.current) layerRef.current.setMap(null);
    };
  }, [map, visualization, complaints]);

  return null;
}

function LeafletFallbackMap({
  complaints,
  height,
  onPinClick,
  center,
  zoom,
  mode,
  selectable,
  selectedPosition,
  onLocationSelect,
}) {
  const containerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const selectionMarkerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapInstanceRef.current) return;
    const map = L.map(containerRef.current, {
      center: center || Bangalore_CENTER,
      zoom: zoom || 12,
      scrollWheelZoom: true,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerGroupRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (center && Array.isArray(center) && center.length === 2) {
      map.setView(center, zoom || map.getZoom());
    }
  }, [center?.[0], center?.[1], zoom]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;
    group.clearLayers();

    (complaints || []).forEach((c) => {
      const pos = extractLatLon(c);
      if (!pos) return;
      const info = extractDisplay(c);
      const color = info.status === 'Resolved' ? PRIORITY_COLORS.Resolved : PRIORITY_COLORS[info.priority] || '#176B45';

      if (mode === 'heatmap') {
        L.circle([pos.lat, pos.lng], {
          radius: info.priority === 'Critical' ? 650 : info.priority === 'High' ? 480 : 350,
          color,
          fillColor: color,
          fillOpacity: 0.28,
          weight: 1,
        }).addTo(group);
      }

      const marker = L.circleMarker([pos.lat, pos.lng], {
        radius: 8,
        color: '#FFFFFF',
        weight: 2,
        fillColor: color,
        fillOpacity: 0.95,
      });

      marker.bindPopup(
        `<div style="font-family:Inter,sans-serif;min-width:180px">
          <div style="font-weight:700;color:#176B45;font-size:12px">${info.id}</div>
          <div style="font-weight:600;margin:4px 0;font-size:13px">${info.title.slice(0, 80)}</div>
          <div style="font-size:11.5px;color:#5B665F">${info.department} · ${info.priority}</div>
        </div>`
      );

      marker.on('click', () => onPinClick?.(c));
      marker.addTo(group);
    });
  }, [complaints, mode]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map || !selectable) return;

    const handleClick = (e) => {
      onLocationSelect?.(e.latlng.lat, e.latlng.lng);
    };
    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [selectable, onLocationSelect]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;
    if (selectionMarkerRef.current) {
      selectionMarkerRef.current.remove();
      selectionMarkerRef.current = null;
    }
    if (selectable && selectedPosition && selectedPosition.length === 2) {
      selectionMarkerRef.current = L.circleMarker(selectedPosition, {
        radius: 10,
        color: '#FFFFFF',
        weight: 3,
        fillColor: '#176B45',
        fillOpacity: 1,
      }).addTo(map);
      map.panTo(selectedPosition);
    }
  }, [selectable, selectedPosition?.[0], selectedPosition?.[1]]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: height === '100%' ? '100%' : height,
        minHeight: typeof height === 'number' ? height : 320,
      }}
    />
  );
}

export default function MapComponent({
  complaints = [],
  height = 400,
  onPinClick,
  center,
  zoom = 12,
  mode = 'markers',
  selectable = false,
  selectedPosition = null,
  onLocationSelect,
}) {
  const apiKey = import.meta.env.VITE_MAPS_API_KEY;
  const [selected, setSelected] = useState(null);

  const resolvedCenter = useMemo(() => {
    if (selectedPosition && Array.isArray(selectedPosition)) return { lat: selectedPosition[0], lng: selectedPosition[1] };
    if (center && Array.isArray(center)) return { lat: center[0], lng: center[1] };
    return { lat: Bangalore_CENTER[0], lng: Bangalore_CENTER[1] };
  }, [center, selectedPosition]);

  // Use Google Maps if a valid API key is explicitly provided, else seamlessly render interactive Leaflet OpenStreetMap
  if (!apiKey) {
    return (
      <div style={{ width: '100%', height: height === '100%' ? '100%' : height, position: 'relative' }}>
        <LeafletFallbackMap
          complaints={complaints}
          height={height}
          onPinClick={onPinClick}
          center={selectedPosition || center || Bangalore_CENTER}
          zoom={zoom}
          mode={mode}
          selectable={selectable}
          selectedPosition={selectedPosition}
          onLocationSelect={onLocationSelect}
        />
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: height === '100%' ? '100%' : height, position: 'relative' }}>
      <APIProvider apiKey={apiKey} libraries={['visualization', 'marker']}>
        <GoogleMap
          defaultCenter={resolvedCenter}
          defaultZoom={zoom}
          gestureHandling="greedy"
          disableDefaultUI={false}
          onClick={(e) => {
            if (selectable && e.detail?.latLng) {
              onLocationSelect?.(e.detail.latLng.lat, e.detail.latLng.lng);
            }
          }}
        >
          {mode === 'heatmap' && <GoogleHeatmapLayer complaints={complaints} />}

          {!selectable &&
            (complaints || []).map((c, i) => (
              <GoogleDirectMarker
                key={`${extractDisplay(c).id}-${i}`}
                complaint={c}
                onClick={(comp) => {
                  setSelected(comp);
                  onPinClick?.(comp);
                }}
              />
            ))}

          {selectable && selectedPosition && (
            <GoogleMarker position={{ lat: selectedPosition[0], lng: selectedPosition[1] }} />
          )}

          {selected && extractLatLon(selected) && (
            <InfoWindow position={extractLatLon(selected)} onCloseClick={() => setSelected(null)}>
              <div style={{ padding: 4, maxWidth: 220 }}>
                <p style={{ fontWeight: 700, color: '#176B45', fontSize: 12 }}>{extractDisplay(selected).id}</p>
                <p style={{ fontSize: 12.5, marginTop: 4 }}>{extractDisplay(selected).title}</p>
              </div>
            </InfoWindow>
          )}
        </GoogleMap>
      </APIProvider>
    </div>
  );
}
