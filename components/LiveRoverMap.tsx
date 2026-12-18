"use client";

import { useEffect, useMemo } from "react";

export interface MapCheckpoint {
  latitude: number;
  longitude: number;
}

interface Props {
  latitude: number;
  longitude: number;
  headingDegrees?: number;
  label?: string;
  checkpoints?: MapCheckpoint[];
  pathPoints?: MapCheckpoint[];
  onAddCheckpoint?: (cp: MapCheckpoint) => void;
}

export default function LiveRoverMap({
  latitude,
  longitude,
  headingDegrees = 0,
  label = "PaddyRover",
  checkpoints = [],
  pathPoints = [],
  onAddCheckpoint,
}: Props) {
  const safeLat = Number.isFinite(latitude) && latitude !== 0 ? latitude : 8.5241;
  const safeLng = Number.isFinite(longitude) && longitude !== 0 ? longitude : 76.9366;

  useEffect(() => {
    if (!onAddCheckpoint) return;
    const handler = (ev: MessageEvent) => {
      if (ev.data?.type === "KRISHIDRISHTI_MAP_CLICK") {
        onAddCheckpoint({ latitude: ev.data.lat, longitude: ev.data.lng });
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, [onAddCheckpoint]);

  const cpJson = JSON.stringify(checkpoints);
  const pathJson = JSON.stringify(pathPoints);

  const html = useMemo(
    () => `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1.0" />
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
  <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
  <style>
    html, body, #map { margin: 0; padding: 0; width: 100%; height: 100%; }
  </style>
</head>
<body>
  <div id="map"></div>
  <script>
    var map = L.map('map', { zoomControl: true }).setView([${safeLat}, ${safeLng}], 18);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);
    var marker = L.circleMarker([${safeLat}, ${safeLng}], {
      radius: 9,
      color: '#ffffff',
      weight: 3,
      fillColor: '#ff6b6b',
      fillOpacity: 1
    }).addTo(map);
    marker.bindPopup('${label} (${safeLat.toFixed(5)}, ${safeLng.toFixed(5)}) · ${Math.round(headingDegrees)}°').openPopup();

    var cps = ${cpJson};
    cps.forEach(function(cp, idx) {
      L.circleMarker([cp.latitude, cp.longitude], {
        radius: 7,
        color: '#ffffff',
        weight: 2,
        fillColor: '#469657',
        fillOpacity: 0.95
      }).addTo(map).bindTooltip('CP ' + (idx + 1));
    });

    var pathPts = ${pathJson};
    if (pathPts.length > 1) {
      var latlngs = pathPts.filter(function(p){ return p.latitude && p.longitude; }).map(function(p){ return [p.latitude, p.longitude]; });
      if (latlngs.length > 1) {
        L.polyline(latlngs, { color: '#2563eb', weight: 4, opacity: 0.85 }).addTo(map);
      }
    }

    map.on('click', function(e) {
      window.parent.postMessage({ type: 'KRISHIDRISHTI_MAP_CLICK', lat: e.latlng.lat, lng: e.latlng.lng }, '*');
    });
  </script>
</body>
</html>`,
    [safeLat, safeLng, headingDegrees, label, cpJson, pathJson]
  );

  return (
    <div style={{ width: "100%", height: 280, borderRadius: 14, overflow: "hidden", border: "1px solid #ece4dd" }}>
      <iframe
        title="Live Rover GPS Map"
        srcDoc={html}
        style={{ width: "100%", height: "100%", border: 0 }}
        loading="lazy"
      />
    </div>
  );
}
