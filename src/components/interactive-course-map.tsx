/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup, Marker, TileLayer } from "leaflet";
import { HOLES } from "@/lib/course";
import { Course3DViewer } from "@/components/course-3d-viewer";
import { getCourseModel } from "@/lib/virtual-tour";
import Link from "next/link";

type HoleCoord = {
  lat: number;
  lng: number;
  greenLat: number;
  greenLng: number;
  waypoints?: [number, number][];
};

const CLUBHOUSE_COORD = { lat: 6.7970, lng: -5.2532 };
const LAKE_CENTER_COORD = { lat: 6.7938, lng: -5.2479 };

/**
 * GPS-verified hole coordinates (1–18) calibrated directly from on-course
 * blue-dot GPS screenshots at each green and the 3D circuit model:
 * - Club-House (Point 19) at [6.7970, -5.2532]
 * - Hole 1–4 NW & North loop; Hole 5–9 SW & central return
 * - Hole 10–12 South shore of Lac aux Crocodiles & Island Green (Trou 12 at [6.7922, -5.2470])
 * - Hole 13–15 East fairway & NE corner; Hole 16–18 Peninsula, Bridge & Club-House finish
 */
const HOLE_COORDS: Record<number, HoleCoord> = {
  1: {
    lat: 6.79797,
    lng: -5.25274,
    waypoints: [[6.7996, -5.2518]],
    greenLat: 6.79994,
    greenLng: -5.24911,
  },
  2: { lat: 6.79955, lng: -5.24885, greenLat: 6.79973, greenLng: -5.2478 },
  3: { lat: 6.79882, lng: -5.24734, greenLat: 6.79537, greenLng: -5.24747 },
  4: { lat: 6.79555, lng: -5.24725, greenLat: 6.79853, greenLng: -5.2471 },
  5: { lat: 6.79935, lng: -5.24729, greenLat: 6.7978, greenLng: -5.2516 },
  6: { lat: 6.79844, lng: -5.25149, greenLat: 6.7974, greenLng: -5.2523 },
  7: { lat: 6.79723, lng: -5.25167, greenLat: 6.7984, greenLng: -5.2488 },
  8: { lat: 6.79805, lng: -5.24915, greenLat: 6.79554, greenLng: -5.24868 },
  9: { lat: 6.79535, lng: -5.24890, greenLat: 6.79625, greenLng: -5.25275 },
  10: { lat: 6.79554, lng: -5.25272, greenLat: 6.79483, greenLng: -5.24917 },
  11: { lat: 6.79440, lng: -5.24940, greenLat: 6.79238, greenLng: -5.24914 },
  12: { lat: 6.79205, lng: -5.24855, greenLat: 6.79223, greenLng: -5.24696 },
  13: {
    lat: 6.79255,
    lng: -5.24635,
    waypoints: [[6.7938, -5.24635]],
    greenLat: 6.79493,
    greenLng: -5.24704,
  },
  14: { lat: 6.79521, lng: -5.24651, greenLat: 6.79265, greenLng: -5.24377 },
  15: { lat: 6.79240, lng: -5.24415, greenLat: 6.79204, greenLng: -5.24626 },
  16: { lat: 6.79235, lng: -5.24635, greenLat: 6.79475, greenLng: -5.24794 },
  17: { lat: 6.79495, lng: -5.24765, greenLat: 6.79505, greenLng: -5.2489 },
  18: { lat: 6.79540, lng: -5.24905, greenLat: 6.7966, greenLng: -5.2527 },
};

function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3;
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}

function calculateBearingDeg(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const dLambda = ((lon2 - lon1) * Math.PI) / 180;
  const y = Math.sin(dLambda) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
  const theta = Math.atan2(y, x);
  return Math.round(((theta * 180) / Math.PI + 360) % 360);
}

function bearingToCardinal(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round(deg / 45) % 8];
}

function getHolePathPoints(coords: HoleCoord): [number, number][] {
  return [[coords.lat, coords.lng], ...(coords.waypoints ?? []), [coords.greenLat, coords.greenLng]];
}

function interpolatePoint(
  p1: [number, number],
  p2: [number, number],
  t: number
): [number, number] {
  return [p1[0] + (p2[0] - p1[0]) * t, p1[1] + (p2[1] - p1[1]) * t];
}

export function InteractiveCourseMap() {
  const [selectedHole, setSelectedHole] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<"3d" | "map">("3d");
  const [mapLayer, setMapLayer] = useState<"satellite" | "osm">("satellite");
  const [legendOpen, setLegendOpen] = useState<boolean>(false);
  const [coordsMap, setCoordsMap] = useState<Record<number, HoleCoord>>(HOLE_COORDS);
  const [calibrationOpen, setCalibrationOpen] = useState<boolean>(false);
  const [calibrationTarget, setCalibrationTarget] = useState<"tee" | "green">("green");
  const [copiedCoords, setCopiedCoords] = useState<boolean>(false);
  const [filters, setFilters] = useState({
    departs: true,
    greens: true,
    fairways: true,
    circuit: false,
    eau: true,
    autres: true,
  });

  // GPS state
  const [gpsActive, setGpsActive] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string>("");
  const [playerPos, setPlayerPos] = useState<{ lat: number; lng: number; accuracy: number } | null>(
    null
  );
  const [watchId, setWatchId] = useState<number | null>(null);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markersLayerRef = useRef<LayerGroup | null>(null);
  const playerMarkerRef = useRef<Marker | null>(null);
  const tileLayerRef = useRef<TileLayer | null>(null);

  const selectedHoleRef = useRef(selectedHole);
  const filtersRef = useRef(filters);
  const playerPosRef = useRef(playerPos);
  const coordsMapRef = useRef(coordsMap);
  const calibrationOpenRef = useRef(calibrationOpen);
  const calibrationTargetRef = useRef(calibrationTarget);
  selectedHoleRef.current = selectedHole;
  filtersRef.current = filters;
  playerPosRef.current = playerPos;
  coordsMapRef.current = coordsMap;
  calibrationOpenRef.current = calibrationOpen;
  calibrationTargetRef.current = calibrationTarget;

  const currentHoleData = HOLES[selectedHole - 1];
  const model3D = getCourseModel();

  function addGuideArrow(
    layer: any,
    LInstance: any,
    from: [number, number],
    to: [number, number],
    t: number,
    variant: "fairway" | "transition" | "gps",
    delaySec = 0
  ) {
    const pos = interpolatePoint(from, to, t);
    const bearing = calculateBearingDeg(from[0], from[1], to[0], to[1]);
    const color =
      variant === "fairway" ? "#e7cf98" : variant === "gps" ? "#34d399" : "#38bdf8";
    const arrowIcon = LInstance.divIcon({
      className: "custom-golf-marker",
      html: `<div class="guide-arrow-marker guide-arrow-${variant}" style="transform:rotate(${bearing}deg);animation-delay:${delaySec}s;color:${color}">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="6 15 12 9 18 15" />
        </svg>
      </div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    });
    layer.addLayer(LInstance.marker(pos, { icon: arrowIcon, interactive: false }));
  }

  function drawMapFeatures(
    map: any,
    layer: any,
    LInstance: any,
    holeNum: number,
    currentFilters: typeof filters,
    currentPlayerPos: typeof playerPos,
    currentCoords: Record<number, HoleCoord>
  ) {
    layer.clearLayers();

    // 1. Optional Full 1-18 Circuit Overview
    if (currentFilters.circuit) {
      for (let n = 1; n <= 18; n++) {
        const c = currentCoords[n];
        const nextC = n < 18 ? currentCoords[n + 1] : null;
        if (n !== holeNum) {
          layer.addLayer(
            LInstance.polyline(getHolePathPoints(c), {
              color: "#e7cf98",
              weight: 2,
              opacity: 0.28,
            })
          );
          if (nextC) {
            layer.addLayer(
              LInstance.polyline(
                [
                  [c.greenLat, c.greenLng],
                  [nextC.lat, nextC.lng],
                ],
                { color: "#38bdf8", weight: 1.5, dashArray: "3, 6", opacity: 0.28 }
              )
            );
          }
        }
      }
    }

    // 2. Draw all Tee & Green markers + Active Hole Fairway & Transition Journey
    Object.entries(currentCoords).forEach(([numStr, coords]) => {
      const n = Number(numStr);
      const isCurrent = n === holeNum;

      if (currentFilters.departs) {
        const teeIcon = LInstance.divIcon({
          className: "custom-golf-marker",
          html: `<div class="marker-tee ${isCurrent ? "marker-active-tee" : ""}">T${n}</div>`,
          iconSize: [26, 26],
          iconAnchor: [13, 13],
        });
        const teeMarker = LInstance.marker([coords.lat, coords.lng], { icon: teeIcon })
          .bindPopup(
            `<strong>Trou ${n} — Départ</strong><br/>PAR ${HOLES[n - 1].par} · Index ${HOLES[n - 1].strokeIndex}`
          )
          .on("click", () => setSelectedHole(n));
        layer.addLayer(teeMarker);
      }

      if (currentFilters.greens) {
        const greenIcon = LInstance.divIcon({
          className: "custom-golf-marker",
          html: `<div class="marker-green ${isCurrent ? "marker-active-green" : ""}">⛳${n}</div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
        });
        const greenMarker = LInstance.marker([coords.greenLat, coords.greenLng], {
          icon: greenIcon,
        })
          .bindPopup(
            `<strong>Trou ${n} — Green</strong><br/>Distance Blanc : ${HOLES[n - 1].distances.WHITE} m`
          )
          .on("click", () => setSelectedHole(n));
        layer.addLayer(greenMarker);
      }

      if (isCurrent && currentFilters.fairways) {
        const pathPts = getHolePathPoints(coords);
        layer.addLayer(
          LInstance.polyline(pathPts, {
            color: "#e7cf98",
            weight: 4,
            opacity: 0.85,
          })
        );

        // Animated guide chevron along each fairway segment
        for (let i = 0; i < pathPts.length - 1; i++) {
          const segStart = pathPts[i];
          const segEnd = pathPts[i + 1];
          addGuideArrow(layer, LInstance, segStart, segEnd, 0.5, "fairway", i * 0.25);
        }

        // Player transition journey: Green N -> Tee N+1 (or Club House after 18)
        const nextTarget: [number, number] =
          n < 18
            ? [currentCoords[n + 1].lat, currentCoords[n + 1].lng]
            : [CLUBHOUSE_COORD.lat, CLUBHOUSE_COORD.lng];
        const greenPt: [number, number] = [coords.greenLat, coords.greenLng];
        const walkDist = calculateDistanceMeters(
          greenPt[0],
          greenPt[1],
          nextTarget[0],
          nextTarget[1]
        );
        const transitionLabel =
          n < 18 ? `Vers Départ Trou ${n + 1} (${walkDist} m)` : `Retour Club-House (${walkDist} m)`;

        layer.addLayer(
          LInstance.polyline([greenPt, nextTarget], {
            color: "#38bdf8",
            weight: 2.5,
            dashArray: "4, 6",
            opacity: 0.85,
          }).bindPopup(`<strong>Trajet joueur</strong><br/>${transitionLabel}`)
        );
        addGuideArrow(layer, LInstance, greenPt, nextTarget, 0.5, "transition", 0.2);
      }
    });

    // 3. Live GPS guide line + animated arrow to active hole green
    if (currentPlayerPos && currentCoords[holeNum]) {
      const targetGreen: [number, number] = [
        currentCoords[holeNum].greenLat,
        currentCoords[holeNum].greenLng,
      ];
      const playerPt: [number, number] = [currentPlayerPos.lat, currentPlayerPos.lng];
      layer.addLayer(
        LInstance.polyline([playerPt, targetGreen], {
          color: "#34d399",
          weight: 3,
          dashArray: "5, 6",
          opacity: 0.9,
        })
      );
      addGuideArrow(layer, LInstance, playerPt, targetGreen, 0.5, "gps", 0.1);
    }

    if (currentFilters.eau) {
      const waterIcon = LInstance.divIcon({
        className: "custom-golf-marker",
        html: `<div class="marker-water">💧 Lac aux Crocodiles</div>`,
        iconSize: [120, 24],
      });
      const waterMarker = LInstance.marker([LAKE_CENTER_COORD.lat, LAKE_CENTER_COORD.lng], {
        icon: waterIcon,
      }).bindPopup(
        "<strong>Obstacle d'Eau Principal (Lac aux Crocodiles)</strong><br/>Obstacle d'eau frontal avec dropping zone officielle."
      );
      layer.addLayer(waterMarker);
    }

    if (currentFilters.autres) {
      const clubIcon = LInstance.divIcon({
        className: "custom-golf-marker",
        html: `<div class="marker-tee marker-active-tee" style="background:#0a271d;border:2px solid #c89f53;color:#c89f53;font-weight:700;width:auto;padding:2px 8px;border-radius:12px;font-size:11px;">🏛️ Club-House / Piscine</div>`,
        iconSize: [140, 24],
        iconAnchor: [70, 12],
      });
      const clubMarker = LInstance.marker([CLUBHOUSE_COORD.lat, CLUBHOUSE_COORD.lng], {
        icon: clubIcon,
      }).bindPopup(
        "<strong>Club-House du Président Golf</strong><br/>Bâtiment Roger Taillibert, Pro Shop, Piscine & Lounge (Point 19 sur la maquette)."
      );
      layer.addLayer(clubMarker);
    }

    const target = HOLE_COORDS[holeNum];
    if (target) {
      map.flyTo([(target.lat + target.greenLat) / 2, (target.lng + target.greenLng) / 2], 16, {
        duration: 1.0,
      });
    }
  }

  useEffect(() => {
    let isMounted = true;

    async function initLeaflet() {
      if (typeof window === "undefined" || !mapContainerRef.current) return;
      const L = (await import("leaflet")).default;
      if (!isMounted) return;

      if (!mapInstanceRef.current && mapContainerRef.current) {
        const map = L.map(mapContainerRef.current, {
          center: [6.7975, -5.2495],
          zoom: 16,
          zoomControl: false,
        });

        L.control.zoom({ position: "topright" }).addTo(map);
        L.control.scale({ imperial: false, position: "bottomright" }).addTo(map);

        const satelliteUrl =
          "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
        const osmUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

        const tileLayer = L.tileLayer(mapLayer === "satellite" ? satelliteUrl : osmUrl, {
          attribution: "Imagerie © Esri & contributeurs",
          maxZoom: 19,
        }).addTo(map);

        tileLayerRef.current = tileLayer;
        const markersLayer = L.layerGroup().addTo(map);
        markersLayerRef.current = markersLayer;
        mapInstanceRef.current = map;

        map.on("click", (ev: any) => {
          if (!calibrationOpenRef.current) return;
          const lat = Number(ev.latlng.lat.toFixed(5));
          const lng = Number(ev.latlng.lng.toFixed(5));
          const h = selectedHoleRef.current;
          const tgt = calibrationTargetRef.current;
          setCoordsMap((prev) => {
            const cur = prev[h];
            if (!cur) return prev;
            return {
              ...prev,
              [h]:
                tgt === "tee"
                  ? { ...cur, lat, lng }
                  : { ...cur, greenLat: lat, greenLng: lng },
            };
          });
        });

        drawMapFeatures(
          map,
          markersLayer,
          L,
          selectedHoleRef.current,
          filtersRef.current,
          playerPosRef.current,
          coordsMapRef.current
        );
      }
    }

    if (activeTab === "map") {
      void initLeaflet();
    }

    return () => {
      isMounted = false;
    };
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!mapInstanceRef.current || !tileLayerRef.current) return;
    const satelliteUrl =
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
    const osmUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    tileLayerRef.current.setUrl(mapLayer === "satellite" ? satelliteUrl : osmUrl);
  }, [mapLayer]);

  useEffect(() => {
    if (activeTab === "map" && mapInstanceRef.current) {
      setTimeout(() => {
        mapInstanceRef.current?.invalidateSize();
      }, 50);
    }
  }, [activeTab]);

  useEffect(() => {
    if (!mapInstanceRef.current || !markersLayerRef.current) return;
    void import("leaflet").then((mod) => {
      if (mapInstanceRef.current && markersLayerRef.current) {
        drawMapFeatures(
          mapInstanceRef.current,
          markersLayerRef.current,
          mod.default,
          selectedHole,
          filters,
          playerPos,
          coordsMap
        );
      }
    });
  }, [selectedHole, filters, playerPos, coordsMap]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleGps = () => {
    if (gpsActive) {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
      setGpsActive(false);
      setPlayerPos(null);
      if (playerMarkerRef.current && mapInstanceRef.current) {
        mapInstanceRef.current.removeLayer(playerMarkerRef.current);
        playerMarkerRef.current = null;
      }
      return;
    }

    if (!("geolocation" in navigator)) {
      setGpsError("La géolocalisation n'est pas supportée par votre navigateur.");
      return;
    }

    setGpsError("");
    setGpsActive(true);

    const id = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        setPlayerPos({ lat: latitude, lng: longitude, accuracy: Math.round(accuracy) });

        if (mapInstanceRef.current) {
          void import("leaflet").then((mod) => {
            if (!playerMarkerRef.current && mapInstanceRef.current) {
              const playerIcon = mod.default.divIcon({
                className: "custom-golf-marker",
                html: `<div class="marker-player"><div class="player-dot"></div><div class="player-pulse"></div></div>`,
                iconSize: [24, 24],
                iconAnchor: [12, 12],
              });
              playerMarkerRef.current = mod.default
                .marker([latitude, longitude], { icon: playerIcon })
                .addTo(mapInstanceRef.current);
            } else if (playerMarkerRef.current) {
              playerMarkerRef.current.setLatLng([latitude, longitude]);
            }
          });
        }
      },
      () => {
        setGpsError("Signal GPS non disponible ou autorisation refusée.");
        setGpsActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 12000 }
    );

    setWatchId(id);
  };

  const activeCoords = coordsMap[selectedHole];
  const distanceToGreen =
    playerPos && activeCoords
      ? calculateDistanceMeters(
          playerPos.lat,
          playerPos.lng,
          activeCoords.greenLat,
          activeCoords.greenLng
        )
      : null;

  // Live compass bearing (GPS -> Green if GPS active, else Tee -> Green)
  const compassOrigin = playerPos
    ? { lat: playerPos.lat, lng: playerPos.lng }
    : { lat: activeCoords.lat, lng: activeCoords.lng };
  const targetBearingDeg = calculateBearingDeg(
    compassOrigin.lat,
    compassOrigin.lng,
    activeCoords.greenLat,
    activeCoords.greenLng
  );
  const targetCardinal = bearingToCardinal(targetBearingDeg);

  const nextTeeCoord =
    selectedHole < 18 ? coordsMap[selectedHole + 1] : CLUBHOUSE_COORD;
  const transitionMeters = calculateDistanceMeters(
    activeCoords.greenLat,
    activeCoords.greenLng,
    nextTeeCoord.lat,
    nextTeeCoord.lng
  );

  const copyCalibratedCoords = () => {
    void navigator.clipboard?.writeText(JSON.stringify(coordsMap, null, 2));
    setCopiedCoords(true);
    setTimeout(() => setCopiedCoords(false), 2500);
  };

  return (
    <div className="course-interactive-card">
      {/* Top Bar Switcher: Map vs 3D */}
      <div className="map-view-header">
        <div className="view-mode-tabs">
          <button
            type="button"
            className={`view-mode-btn ${activeTab === "map" ? "active" : ""}`}
            onClick={() => setActiveTab("map")}
          >
            🗺️ Carte Satellite &amp; GPS
          </button>
          <button
            type="button"
            className={`view-mode-btn ${activeTab === "3d" ? "active" : ""}`}
            onClick={() => setActiveTab("3d")}
          >
            🌐 Maquette 3D Interactive
          </button>
        </div>
        <div className="view-mode-right">
          {activeTab === "map" && (
            <button
              type="button"
              className="btn-secondary"
              style={{
                padding: "4px 10px",
                fontSize: "11px",
                marginRight: "8px",
                borderColor: calibrationOpen ? "#c89f53" : undefined,
                color: calibrationOpen ? "#e7cf98" : undefined,
              }}
              onClick={() => setCalibrationOpen((prev) => !prev)}
            >
              {calibrationOpen ? "✕ Fermer calibration" : "📍 Calibrer"}
            </button>
          )}
          <span className="badge-verified">Données officielles club</span>
        </div>
      </div>

      <div className="course-map-grid">
        <div className="map-visual-pane">
          <div
            className="leaflet-wrapper"
            style={{ display: activeTab === "map" ? "block" : "none", height: "100%", width: "100%" }}
          >
            <div ref={mapContainerRef} className="leaflet-map-root" />

            {/* Floating Layer Controls (collapsed by default on mobile) */}
            <div className={`map-overlay-card map-legend-card ${legendOpen ? "is-open" : "is-collapsed"}`}>
              <button
                type="button"
                className="legend-toggle-btn"
                onClick={() => setLegendOpen((prev) => !prev)}
                aria-expanded={legendOpen}
              >
                <span className="legend-title">Éléments</span>
                <span className="legend-chevron">{legendOpen ? "▴" : "▾"}</span>
              </button>
              {legendOpen && (
                <div className="legend-items-list">
                  <label className="legend-item">
                    <input
                      type="checkbox"
                      checked={filters.departs}
                      onChange={(e) => setFilters({ ...filters, departs: e.target.checked })}
                    />
                    <span className="legend-color-dots">
                      <span className="dot dot-white" />
                      <span className="dot dot-yellow" />
                      <span className="dot dot-blue" />
                      <span className="dot dot-red" />
                    </span>
                    <span>Départs</span>
                  </label>
                  <label className="legend-item">
                    <input
                      type="checkbox"
                      checked={filters.greens}
                      onChange={(e) => setFilters({ ...filters, greens: e.target.checked })}
                    />
                    <span className="legend-box box-green" />
                    <span>Greens</span>
                  </label>
                  <label className="legend-item">
                    <input
                      type="checkbox"
                      checked={filters.fairways}
                      onChange={(e) => setFilters({ ...filters, fairways: e.target.checked })}
                    />
                    <span className="legend-box box-fairway" />
                    <span>Flèches &amp; Trajet</span>
                  </label>
                  <label className="legend-item">
                    <input
                      type="checkbox"
                      checked={filters.circuit}
                      onChange={(e) => setFilters({ ...filters, circuit: e.target.checked })}
                    />
                    <span className="legend-box box-bunker" />
                    <span>Circuit 1–18</span>
                  </label>
                  <label className="legend-item">
                    <input
                      type="checkbox"
                      checked={filters.eau}
                      onChange={(e) => setFilters({ ...filters, eau: e.target.checked })}
                    />
                    <span className="legend-box box-water" />
                    <span>Eau</span>
                  </label>
                  <label className="legend-item">
                    <input
                      type="checkbox"
                      checked={filters.autres}
                      onChange={(e) => setFilters({ ...filters, autres: e.target.checked })}
                    />
                    <span className="legend-box box-other" />
                    <span>Autres</span>
                  </label>
                </div>
              )}
            </div>

            {/* Floating Tile Switcher */}
            <div className="map-overlay-card map-tiles-card">
              <label className="tile-radio-item">
                <input
                  type="radio"
                  name="mapLayer"
                  value="satellite"
                  checked={mapLayer === "satellite"}
                  onChange={() => setMapLayer("satellite")}
                />
                <span>Satellite</span>
              </label>
              <label className="tile-radio-item">
                <input
                  type="radio"
                  name="mapLayer"
                  value="osm"
                  checked={mapLayer === "osm"}
                  onChange={() => setMapLayer("osm")}
                />
                <span>Plan OSM</span>
              </label>
            </div>

            {/* Calibration Bar (when enabled) */}
            {calibrationOpen && (
              <div
                className="map-overlay-card"
                style={{
                  bottom: "12px",
                  right: "12px",
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  gap: "6px",
                  zIndex: 500,
                  maxWidth: "290px",
                }}
              >
                <span style={{ fontWeight: 700, fontSize: "11px" }}>
                  Cliquez sur la carte pour placer :
                </span>
                <button
                  type="button"
                  onClick={() => setCalibrationTarget("tee")}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "6px",
                    border: "1px solid #103224",
                    background: calibrationTarget === "tee" ? "#103224" : "#fff",
                    color: calibrationTarget === "tee" ? "#fff" : "#103224",
                    fontWeight: 700,
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >
                  Départ T{selectedHole}
                </button>
                <button
                  type="button"
                  onClick={() => setCalibrationTarget("green")}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "6px",
                    border: "1px solid #238b45",
                    background: calibrationTarget === "green" ? "#238b45" : "#fff",
                    color: calibrationTarget === "green" ? "#fff" : "#238b45",
                    fontWeight: 700,
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >
                  Green {selectedHole}
                </button>
                <button
                  type="button"
                  onClick={copyCalibratedCoords}
                  style={{
                    padding: "4px 8px",
                    borderRadius: "6px",
                    border: "1px solid #c89f53",
                    background: "#c89f53",
                    color: "#0b1c15",
                    fontWeight: 800,
                    fontSize: "11px",
                    cursor: "pointer",
                  }}
                >
                  {copiedCoords ? "✓ Copié !" : "📋 Copier JSON"}
                </button>
              </div>
            )}

            {/* Navigation Compass Overlay */}
            <div className="map-overlay-card map-compass-card" aria-label="Boussole de parcours">
              <div className="compass-dial">
                <span className="compass-n">N</span>
                <span className="compass-e">E</span>
                <span className="compass-s">S</span>
                <span className="compass-w">O</span>
                <div
                  className="compass-needle"
                  style={{ transform: `rotate(${targetBearingDeg}deg)` }}
                />
              </div>
              <div className="compass-meta">
                <strong>
                  {targetCardinal} · {targetBearingDeg}°
                </strong>
                <span>
                  {distanceToGreen !== null
                    ? `GPS → Green ${selectedHole} : ${distanceToGreen} m`
                    : `Cap Trou ${selectedHole} (${currentHoleData.distances.WHITE} m)`}
                </span>
              </div>
            </div>
          </div>

          <div
            className="embedded-3d-wrapper"
            style={{ display: activeTab === "3d" ? "block" : "none", height: "100%", width: "100%" }}
          >
            <Course3DViewer
              model={model3D}
              selectedHole={selectedHole}
              onAnnotationSelect={(num) => setSelectedHole(num)}
            />
          </div>
        </div>

        {/* Right column: Hole Selector & Details */}
        <div className="map-sidebar-pane">
          <div className="hole-selector-top">
            <button
              type="button"
              className="nav-arrow-btn"
              disabled={selectedHole === 1}
              onClick={() => setSelectedHole((h) => Math.max(1, h - 1))}
            >
              ‹ Préc.
            </button>
            <h2 className="hole-selector-title">Trou {selectedHole}</h2>
            <button
              type="button"
              className="nav-arrow-btn"
              disabled={selectedHole === 18}
              onClick={() => setSelectedHole((h) => Math.min(18, h + 1))}
            >
              Suiv. ›
            </button>
          </div>

          <div className="holes-grid-buttons">
            {HOLES.map((h) => (
              <button
                key={h.number}
                type="button"
                className={`hole-btn-chip ${selectedHole === h.number ? "active" : ""}`}
                onClick={() => setSelectedHole(h.number)}
              >
                {h.number}
              </button>
            ))}
          </div>

          <div className="hole-status-bar">
            <span className="badge-carto">DONNÉES OFFICIELLES DU CLUB</span>
          </div>
          <p className="hole-carto-notice">
            Caractéristiques, cap boussole et trajet joueur recalibrés selon la maquette 3D officielle.
          </p>

          <div className="hole-info-details-table">
            <div className="detail-row">
              <span className="detail-label">Départ blanc</span>
              <span className="detail-val">{currentHoleData.distances.WHITE} m</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Départ jaune</span>
              <span className="detail-val">{currentHoleData.distances.YELLOW} m</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Départ bleu</span>
              <span className="detail-val">{currentHoleData.distances.BLUE} m</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Départ rouge</span>
              <span className="detail-val">{currentHoleData.distances.RED} m</span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Cap &amp; Trajet</span>
              <span className="detail-val">
                {targetCardinal} ({targetBearingDeg}°) ·{" "}
                {selectedHole < 18
                  ? `Vers Trou ${selectedHole + 1} (${transitionMeters} m)`
                  : `Retour Club-House (${transitionMeters} m)`}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Eau</span>
              <span className="detail-val">
                {currentHoleData.isSignatureHole
                  ? "Lac complet — Green en Île (Trou 12)"
                  : currentHoleData.hasWaterHazard
                  ? "Obstacle d'eau en jeu"
                  : "Hors obstacles d'eau majeurs"}
              </span>
            </div>
            <div className="detail-row">
              <span className="detail-label">Autres</span>
              <span className="detail-val">
                {currentHoleData.isSignatureHole
                  ? "Règle locale 4 : Dropping zone obligatoire"
                  : "Obstructions inamovibles (R. 24.2)"}
              </span>
            </div>
            <div className="detail-row summary-highlight-row">
              <span className="detail-label">Par · Index · Distances</span>
              <span className="detail-val highlight-gold">
                PAR {currentHoleData.par} · Index {currentHoleData.strokeIndex}
              </span>
            </div>
          </div>

          {/* MA POSITION Section (GPS) */}
          <div className="my-position-card">
            <div className="my-position-header">
              <span className="my-position-title">MA POSITION</span>
              <span className={`gps-status-pill ${gpsActive ? "active" : ""}`}>
                {gpsActive
                  ? playerPos
                    ? `Précision ±${playerPos.accuracy}m`
                    : "Recherche satellite…"
                  : "Désactivée"}
              </span>
            </div>

            <div className="my-position-controls">
              <button
                type="button"
                className={`btn ${gpsActive ? "btn-outline" : "btn-gold"} small`}
                onClick={toggleGps}
              >
                {gpsActive ? "Désactiver ma position" : "Activer ma position"}
              </button>

              {distanceToGreen !== null && (
                <div className="distance-to-green-badge">
                  Distance au green (Trou {selectedHole}) : <strong>{distanceToGreen} m</strong>
                </div>
              )}
            </div>

            {gpsError && <p className="gps-error-notice">{gpsError}</p>}

            <p className="my-position-disclaimer">
              La position n&apos;est ni enregistrée ni suivie en arrière-plan. Elle est indicative et ne
              remplace pas une mesure officielle de distance.
            </p>
          </div>

          <div className="sidebar-action-cta">
            <Link className="btn btn-primary" href="/round/new" style={{ width: "100%" }}>
              Démarrer une carte de score →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
