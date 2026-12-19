"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle, Check, CircleHelp, CloudOff, Compass, LocateFixed,
  MapPin, Navigation, Pause, Play, Radio, ShieldAlert,
  Square, Tractor, Wifi, Zap
} from "lucide-react";
import { Translations } from "@/lib/i18n/translations";
import Esp32RoverPanel from "@/components/Esp32RoverPanel";
import LiveRoverMap, { MapCheckpoint } from "@/components/LiveRoverMap";
import VirtualJoystick from "@/components/VirtualJoystick";

interface Props {
  t: Translations;
  onNotify: (msg: string) => void;
  farmFields: Array<{ name: string; acres: number }>;
}

export default function RoverControlView({ t, onNotify, farmFields }: Props) {
  const [mode, setMode] = useState<"Autonomous" | "Manual">("Autonomous");
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [confirmModal, setConfirmModal] = useState(false);
  const [confirmType, setConfirmType] = useState<"start" | "emergency">("start");
  const [acknowledged, setAcknowledged] = useState(false);

  // Live state from backend API
  const [connectionState, setConnectionState] = useState<string>("CONNECTING");
  const [battery, setBattery] = useState<number>(0);
  const [destination, setDestination] = useState<string>(farmFields[0]?.name || "My Paddy Field");
  const [adapterName, setAdapterName] = useState<string>("KrishiDrishti Rover");
  const [isDemo, setIsDemo] = useState<boolean>(false);
  const [adapterId, setAdapterId] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsFix, setGpsFix] = useState<boolean>(false);
  const [headingDeg, setHeadingDeg] = useState<number>(0);
  const [checkpoints, setCheckpoints] = useState<MapCheckpoint[]>([]);
  const [pathRecording, setPathRecording] = useState<boolean>(false);
  const [pathReplaying, setPathReplaying] = useState<boolean>(false);
  const [pathStepCount, setPathStepCount] = useState<number>(0);
  const [pathNameInput, setPathNameInput] = useState<string>("Field Lane 1");
  const [savedPaths, setSavedPaths] = useState<Array<{ path_id: string; name: string; point_count: number; points: MapCheckpoint[] }>>([]);
  const [selectedPathId, setSelectedPathId] = useState<string>("");
  const [cameraServo, setCameraServo] = useState<number>(90);
  const [sensorServo, setSensorServo] = useState<number>(90);
  const [camTick, setCamTick] = useState<number>(0);
  const [soilData, setSoilData] = useState<{
    moisturePct?: number;
    temperatureCelsius?: number;
    ph?: number;
    ecUsCm?: number;
    nitrogenMgKg?: number;
    phosphorusMgKg?: number;
    potassiumMgKg?: number;
    irrigationRecommendation?: string;
    nutrientRecommendation?: string;
  } | null>(null);
  const [diseaseResult, setDiseaseResult] = useState<{
    diseaseClass: string;
    confidence: number;
    modelLoaded: boolean;
  } | null>(null);
  const [detectingLeaf, setDetectingLeaf] = useState(false);

  useEffect(() => {
    fetch("/api/rover/path")
      .then((r) => r.json())
      .then((j) => {
        if (j.success && Array.isArray(j.paths)) {
          setSavedPaths(j.paths);
          if (j.paths.length > 0 && !selectedPathId) {
            setSelectedPathId(j.paths[0].path_id);
          }
        }
      })
      .catch(() => {});
  }, [selectedPathId]);

  useEffect(() => {
    const tmr = setInterval(() => setCamTick((n) => n + 1), 700);
    return () => clearInterval(tmr);
  }, []);

  useEffect(() => {
    let active = true;
    const pollSoil = () => {
      fetch("/api/rover/npk")
        .then((r) => r.json())
        .then((j) => {
          if (!active || !j.success || !j.npk) return;
          setSoilData({
            ...j.npk,
            irrigationRecommendation: j.irrigation?.irrigationRecommendation,
            nutrientRecommendation: j.irrigation?.nutrientRecommendation,
          });
        })
        .catch(() => {});
    };
    pollSoil();
    const tmr = setInterval(pollSoil, 3000);
    return () => {
      active = false;
      clearInterval(tmr);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const poll = () => {
      fetch("/api/rover/telemetry")
        .then((res) => res.json())
        .then((json) => {
          if (!active || !json.success) return;
          setConnectionState(json.connectionState || "DEMO_MODE");
          setAdapterName(json.adapter || "Hardware Adapter");
          setIsDemo(Boolean(json.isDemo));
          setAdapterId(json.adapterId || "mock-demo");
          if (json.heartbeat?.batteryPercentage !== undefined) {
            setBattery(json.heartbeat.batteryPercentage);
          }
          if (
            typeof json.telemetry?.coordinates?.latitude === "number" &&
            typeof json.telemetry?.coordinates?.longitude === "number"
          ) {
            const lat = json.telemetry.coordinates.latitude;
            const lng = json.telemetry.coordinates.longitude;
            const hasFix = Boolean(json.telemetry?.gpsFix) || (lat !== 0 && lng !== 0);
            setGpsFix(hasFix);
            if (hasFix) {
              setCoords({ lat, lng });
            }
            if (typeof json.telemetry.coordinates.headingDegrees === "number") {
              setHeadingDeg(json.telemetry.coordinates.headingDegrees);
            }
            if (typeof json.telemetry?.pathRecording === "boolean") {
              setPathRecording(json.telemetry.pathRecording);
            }
            if (typeof json.telemetry?.pathReplaying === "boolean") {
              setPathReplaying(json.telemetry.pathReplaying);
            }
            if (typeof json.telemetry?.pathStepCount === "number") {
              setPathStepCount(json.telemetry.pathStepCount);
            }
          } else if (
            typeof json.telemetry?.latitude === "number" &&
            typeof json.telemetry?.longitude === "number"
          ) {
            setCoords({ lat: json.telemetry.latitude, lng: json.telemetry.longitude });
          }
        })
        .catch(() => {
          if (active) setAdapterId("mock-demo");
        });
    };

    poll();
    const interval = setInterval(poll, 2000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  if (adapterId === "esp32-wifi") {
    return <Esp32RoverPanel onNotify={onNotify} />;
  }
  if (adapterId === null) {
    return (
      <div className="view-enter">
        <div className="page-heading">
          <div>
            <div className="eyebrow">{t.roverEyebrow}</div>
            <h1>{t.roverTitle}</h1>
            <p>{t.roverCheckingConnection}</p>
          </div>
        </div>
      </div>
    );
  }

  const sendCommand = async (commandType: string, payload?: Record<string, unknown>) => {
    try {
      const res = await fetch("/api/rover/command", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          commandType,
          destination: {
            latitude: coords?.lat ?? 8.5241,
            longitude: coords?.lng ?? 76.9366,
            label: destination,
          },
          ...payload,
        }),
      });

      const json = await res.json();
      if (json.success) {
        onNotify(json.message || `Command ${commandType} acknowledged.`);
      } else {
        onNotify(`Notice: ${json.error || json.message}`);
      }
    } catch {
      onNotify("Failed to deliver command to backend.");
    }
  };

  const handleStartMission = () => {
    setConfirmType("start");
    setAcknowledged(false);
    setConfirmModal(true);
  };

  const handleEmergencyStop = () => {
    setConfirmType("emergency");
    setAcknowledged(false);
    setConfirmModal(true);
  };

  const executeConfirmedAction = async () => {
    setConfirmModal(false);
    if (confirmType === "emergency") {
      setRunning(false);
      setPaused(false);
      try {
        await fetch("/api/rover/emergency-stop", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: "Emergency button engaged in web UI" }),
        });
        onNotify(t.roverNotifyEmergency);
      } catch {
        onNotify(t.roverNotifyEmergency);
      }
    } else {
      setRunning(true);
      setPaused(false);
      await sendCommand("START_MISSION", { destination: { field: destination } });
    }
  };

  const getStatusBadge = () => {
    if (connectionState === "CONNECTED") {
      return (
        <span className="status-pill connected" style={{ padding: "8px 11px" }}>
          <Wifi size={11} /> {t.connected}
        </span>
      );
    }
    return (
      <span className="status-pill offline" style={{ padding: "8px 11px" }}>
        <CloudOff size={11} /> {connectionState === "CONNECTING" ? "Connecting..." : "Rover Offline"}
      </span>
    );
  };

  return (
    <div className="view-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">{t.roverEyebrow}</div>
          <h1>{t.roverTitle}</h1>
          <p>{t.roverSubtitle}</p>
        </div>
        {getStatusBadge()}
      </div>

      <div className="demo-banner">
        <CircleHelp size={14} style={{ flex: "none", marginTop: 1 }} />
        <span>{t.roverSafetyNotice}</span>
      </div>

      <div className="rover-panel">
        {/* Rover Telemetry Visual Card */}
        <section className="card card-pad">
          <div className="card-header">
            <div>
              <h2 className="card-title">{t.roverCompanionTitle}</h2>
              <p className="card-subtitle">
                {isDemo ? t.roverDemoSubtitle : t.roverLiveSubtitle}
              </p>
            </div>
            <span className={`status-pill ${isDemo ? "demo" : "connected"}`}>
              {isDemo ? t.roverDemoTag : t.roverLiveTag}
            </span>
          </div>

          <div className="rover-visual">
            <div className="rover-machine">
              <Tractor size={38} strokeWidth={1.5} />
            </div>
            <span className="rover-coord">
              <LocateFixed size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />
              {coords
                ? `${coords.lat.toFixed(4)}° N, ${coords.lng.toFixed(4)}° E · ${destination}`
                : destination}
            </span>
          </div>

          <div className="rover-status-grid">
            <div className="rover-stat">
              <span>{t.batteryLevel}</span>
              <strong style={{ color: "#4e9c5a" }}>
                {battery}% <span style={{ color: "#a19a94", fontSize: 9, fontWeight: 500 }}>· ~4h {t.roverBatteryRemaining}</span>
              </strong>
            </div>

            <div className="rover-stat">
              <span>{t.connection}</span>
              <strong>
                <Wifi size={12} style={{ verticalAlign: "middle", color: "#54ad69", marginRight: 4 }} />
                {connectionState === "CONNECTED" ? t.roverWifiLabel : t.roverDemoBridgeLabel}
              </strong>
            </div>

            <div className="rover-stat">
              <span>{t.currentField}</span>
              <strong>{destination}</strong>
            </div>

            <div className="rover-stat">
              <span>{t.missionStatus}</span>
              <strong style={{ color: running ? (paused ? "#bf8731" : "#4e9c5a") : "#79726c" }}>
                {running ? (paused ? t.roverStatusPaused : t.roverStatusPatrol) : t.roverStatusReady}
              </strong>
            </div>
          </div>
        </section>

        {/* Mission Controls Card */}
        <section className="card card-pad">
          <div className="card-header">
            <div>
              <h2 className="card-title">{t.missionControls}</h2>
              <p className="card-subtitle">{t.roverControlsSubtitle}</p>
            </div>
            <Compass size={17} color="#d98060" />
          </div>

          <div style={{ display: "flex", background: "#f7f4f1", padding: 3, borderRadius: 10, gap: 3 }}>
            {(["Autonomous", "Manual"] as const).map((item) => (
              <button
                key={item}
                onClick={() => setMode(item)}
                style={{
                  flex: 1,
                  border: 0,
                  borderRadius: 8,
                  padding: 8,
                  background: mode === item ? "white" : "transparent",
                  boxShadow: mode === item ? "0 1px 5px #34251912" : "none",
                  fontSize: 9.5,
                  fontFamily: "var(--satoshi)",
                  fontWeight: 750,
                  color: mode === item ? "#35312d" : "#918a85",
                  cursor: "pointer",
                }}
              >
                {item === "Autonomous" ? t.autonomous : t.manual}
              </button>
            ))}
          </div>

          <label className="form-label" htmlFor="destination-select" style={{ marginTop: 12 }}>
            {t.destinationField}
          </label>
          <select
            id="destination-select"
            className="form-control"
            value={destination}
            onChange={(e) => setDestination(e.target.value)}
          >
            {farmFields.map((f) => (
              <option key={f.name} value={f.name}>
                {f.name} ({f.acres} {t.acres})
              </option>
            ))}
          </select>

          {mode === "Manual" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8, marginTop: 12 }}>
              {[
                { label: t.roverMoveForward, rot: "0deg", vec: { forward: 1, steer: 0 } },
                { label: t.roverMoveReverse, rot: "180deg", vec: { forward: -1, steer: 0 } },
                { label: t.roverMoveLeft, rot: "-90deg", vec: { forward: 0, steer: -1 } },
                { label: t.roverMoveRight, rot: "90deg", vec: { forward: 0, steer: 1 } },
              ].map(({ label, rot, vec }) => (
                <button
                  key={label}
                  className="button-secondary"
                  title={label}
                  onClick={() => sendCommand("MANUAL_MOVE", { manualVector: vec })}
                  style={{ padding: "12px 10px", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}
                >
                  <Navigation size={15} style={{ transform: `rotate(${rot})` }} />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          )}

          <div style={{ display: "flex", alignItems: "center", gap: 6, margin: "13px 0 10px", color: "#827a74", fontSize: 10 }}>
            <ShieldAlert size={13} color="#c9973b" />
            {t.geofenceActive} · {t.roverGeofenceVerified}
          </div>

          <div className="rover-actions">
            {!running ? (
              <button className="button-primary" onClick={handleStartMission}>
                <Play size={13} /> {t.startMission}
              </button>
            ) : (
              <button
                className="button-primary"
                onClick={() => {
                  const nextState = !paused;
                  setPaused(nextState);
                  sendCommand(nextState ? "PAUSE_MISSION" : "RESUME_MISSION");
                }}
              >
                {paused ? <Play size={13} /> : <Pause size={13} />} {paused ? t.resumeMission : t.pauseMission}
              </button>
            )}

            <button
              className="button-secondary"
              onClick={() => {
                setRunning(false);
                setPaused(false);
                sendCommand("STOP_MISSION");
              }}
            >
              <Square size={12} /> {t.stopMission}
            </button>

            <button
              className="button-secondary"
              onClick={() => sendCommand("NAVIGATE_WAYPOINT", { label: "Additional sampling waypoint" })}
            >
              <MapPin size={13} /> {t.addWaypoint}
            </button>

            <button
              className="button-secondary button-danger"
              onClick={handleEmergencyStop}
            >
              <Zap size={13} /> {t.emergencyStop}
            </button>
          </div>

          <p style={{ fontSize: 10, color: "#9d958f", lineHeight: 1.5, margin: "12px 0 0" }}>
            {t.roverFooterNote}
          </p>
        </section>
      </div>

      {/* Real-World OpenStreetMap Live GPS Position & Checkpoints */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">{t.roverTitle} · GPS & Compass</h2>
            <p className="card-subtitle">
              {gpsFix && coords
                ? `GPS Fix: ${coords.lat.toFixed(6)}, ${coords.lng.toFixed(6)}`
                : "No GPS satellite fix yet (Default: Trivandrum)"}{" "}
              · <strong>{Math.round(headingDeg)}°</strong> · Tap map for checkpoints ({checkpoints.length})
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, background: "#faf7f4", padding: "6px 10px", borderRadius: 12, border: "1px solid #ece4dd" }}>
              <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#fff", border: "1px solid #e2d8ce", display: "grid", placeItems: "center" }}>
                <Navigation size={14} color="#ff6b6b" style={{ transform: `rotate(${Math.round(headingDeg)}deg)`, transition: "transform 200ms ease-out" }} />
              </div>
              <div style={{ lineHeight: 1.1 }}>
                <div style={{ fontSize: 12, fontWeight: 800, color: "#35312d" }}>{Math.round(headingDeg)}°</div>
                <div style={{ fontSize: 9, color: "#918a85" }}>
                  {["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round((((headingDeg % 360) + 360) % 360) / 45) % 8]}
                </div>
              </div>
            </div>
            {checkpoints.length > 0 && (
              <>
                <button
                  className="button-primary"
                  style={{ padding: "6px 10px", fontSize: 11 }}
                  onClick={() =>
                    sendCommand("NAVIGATE_WAYPOINT", {
                      waypoints: checkpoints.map((c, idx) => ({
                        latitude: c.latitude,
                        longitude: c.longitude,
                        order: idx + 1,
                        label: `CP ${idx + 1}`,
                      })),
                    })
                  }
                >
                  Go ({checkpoints.length})
                </button>
                <button
                  className="button-secondary"
                  style={{ padding: "6px 10px", fontSize: 11 }}
                  onClick={() => setCheckpoints([])}
                >
                  Clear
                </button>
              </>
            )}
          </div>
        </div>
        <LiveRoverMap
          latitude={coords?.lat ?? 8.5241}
          longitude={coords?.lng ?? 76.9366}
          headingDegrees={headingDeg}
          label={destination}
          checkpoints={checkpoints}
          pathPoints={savedPaths.find((p) => p.path_id === selectedPathId)?.points || []}
          onAddCheckpoint={(cp) => setCheckpoints((prev) => [...prev, cp])}
        />

        {/* Teach & Repeat Path Memory */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12, alignItems: "center" }}>
          {!pathRecording ? (
            <button
              className="button-secondary"
              style={{ padding: "8px 12px", fontSize: 11 }}
              onClick={async () => {
                const res = await fetch("/api/rover/path", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "start_record" }),
                });
                const j = await res.json();
                if (j.success) {
                  setPathRecording(true);
                  onNotify("Recording rover path... Drive manually to teach the land route.");
                }
              }}
            >
              Record Path
            </button>
          ) : (
            <button
              className="button-primary"
              style={{ padding: "8px 12px", fontSize: 11 }}
              onClick={async () => {
                const res = await fetch("/api/rover/path", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "stop_record", name: `${destination} (${savedPaths.length + 1})` }),
                });
                const j = await res.json();
                setPathRecording(false);
                if (j.success && j.path) {
                  setSavedPaths((prev) => [j.path, ...prev]);
                  setSelectedPathId(j.path.path_id);
                  onNotify(`Saved path "${j.path.name}" (${j.path.point_count} steps).`);
                }
              }}
            >
              Stop & Save Path
            </button>
          )}

          {savedPaths.length > 0 && (
            <>
              <select
                className="form-control"
                style={{ width: "auto", minWidth: 160, padding: "6px 10px", fontSize: 11 }}
                value={selectedPathId}
                onChange={(e) => setSelectedPathId(e.target.value)}
              >
                {savedPaths.map((p) => (
                  <option key={p.path_id} value={p.path_id}>
                    {p.name} ({p.point_count} pts)
                  </option>
                ))}
              </select>

              {!pathReplaying ? (
                <button
                  className="button-primary"
                  style={{ padding: "8px 12px", fontSize: 11 }}
                  onClick={async () => {
                    const res = await fetch("/api/rover/path", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "replay", path_id: selectedPathId }),
                    });
                    const j = await res.json();
                    if (j.success) {
                      setPathReplaying(true);
                      onNotify("Replaying memorized path autonomously.");
                    }
                  }}
                >
                  Replay Path (Auto)
                </button>
              ) : (
                <button
                  className="button-secondary button-danger"
                  style={{ padding: "8px 12px", fontSize: 11 }}
                  onClick={async () => {
                    await fetch("/api/rover/path", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "stop_replay" }),
                    });
                    setPathReplaying(false);
                    onNotify("Stopped path replay.");
                  }}
                >
                  Stop Replay
                </button>
              )}
            </>
          )}
        </div>
      </section>

      {/* Remote Drive (F/B/L/R) & Servo Arm Control — Always visible for easy access */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">{t.roverRemoteTitle}</h2>
            <p className="card-subtitle">{t.roverRemoteSubtitle}</p>
          </div>
          <Navigation size={17} color="#d98060" />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
            gap: 16,
            alignItems: "start",
          }}
        >
          {/* Circular D-Pad (F / B / L / R) */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 14 }}>
            <div
              style={{
                width: 196,
                height: 196,
                borderRadius: "50%",
                background: "#1b1b1d",
                border: "2px solid #2e2e32",
                boxShadow: "inset 0 2px 10px rgba(0,0,0,0.6)",
                display: "grid",
                gridTemplateColumns: "repeat(3, 1fr)",
                gridTemplateRows: "repeat(3, 1fr)",
                padding: 14,
                gap: 6,
                placeItems: "center",
              }}
            >
              <div />
              <button
                title={t.roverMoveForward}
                onClick={() => sendCommand("MANUAL_MOVE", { manualVector: { forward: 1, steer: 0 } })}
                style={{ width: 48, height: 48, borderRadius: 12, border: 0, background: "#2a2a2e", color: "#f5f5f5", display: "grid", placeItems: "center" }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>↑</span>
              </button>
              <div />

              <button
                title={t.roverMoveLeft}
                onClick={() => sendCommand("MANUAL_MOVE", { manualVector: { forward: 0, steer: -1 } })}
                style={{ width: 48, height: 48, borderRadius: 12, border: 0, background: "#2a2a2e", color: "#f5f5f5", display: "grid", placeItems: "center" }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>←</span>
              </button>
              <button
                title={t.stopMission}
                onClick={() => sendCommand("MANUAL_MOVE", { manualVector: { forward: 0, steer: 0 } })}
                style={{ width: 44, height: 44, borderRadius: "50%", border: 0, background: "#0d0d0e", color: "#ff6b6b", display: "grid", placeItems: "center" }}
              >
                <Square size={14} />
              </button>
              <button
                title={t.roverMoveRight}
                onClick={() => sendCommand("MANUAL_MOVE", { manualVector: { forward: 0, steer: 1 } })}
                style={{ width: 48, height: 48, borderRadius: 12, border: 0, background: "#2a2a2e", color: "#f5f5f5", display: "grid", placeItems: "center" }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>→</span>
              </button>

              <div />
              <button
                title={t.roverMoveReverse}
                onClick={() => sendCommand("MANUAL_MOVE", { manualVector: { forward: -1, steer: 0 } })}
                style={{ width: 48, height: 48, borderRadius: 12, border: 0, background: "#2a2a2e", color: "#f5f5f5", display: "grid", placeItems: "center" }}
              >
                <span style={{ fontSize: 18, lineHeight: 1 }}>↓</span>
              </button>
              <div />
            </div>
          </div>

          {/* Live Camera Preview (Vertically Flipped) & Servo Joystick */}
          <div style={{ background: "#faf7f4", borderRadius: 14, padding: 14, display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#35312d" }}>{t.roverServoTitle}</div>

            <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", background: "#1f1d1b", aspectRatio: "16 / 9", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/rover/camera?t=${camTick}`}
                alt="Rover live camera"
                style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scaleY(-1)" }}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = "none";
                }}
              />
              <span style={{ position: "absolute", bottom: 8, left: 10, fontSize: 10, color: "#fff", background: "rgba(0,0,0,0.55)", padding: "2px 8px", borderRadius: 999 }}>
                LIVE · {cameraServo}°
              </span>
            </div>

            <div style={{ display: "flex", justifyContent: "center" }}>
              <VirtualJoystick
                label="Camera Pan / Tilt Joystick"
                size={130}
                accentColor="#469657"
                autoCenter={false}
                onMove={(x, y) => {
                  const pan = Math.round(90 + x * 60);
                  const tilt = Math.round(90 + y * 45);
                  setCameraServo(tilt);
                  sendCommand("SET_SERVO", { servo: "pan", angle: pan });
                  sendCommand("SET_SERVO", { servo: "camera", angle: tilt });
                }}
              />
            </div>

            <button
              className="button-primary"
              disabled={detectingLeaf}
              style={{ padding: "9px 12px", fontSize: 11 }}
              onClick={async () => {
                setDetectingLeaf(true);
                try {
                  const res = await fetch("/api/rover/disease", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ fieldId: destination }),
                  });
                  const j = await res.json();
                  if (j.success && j.data) {
                    setDiseaseResult(j.data);
                    onNotify(`Leaf Scan: ${j.data.diseaseClass}`);
                  } else {
                    onNotify("Leaf scan failed.");
                  }
                } finally {
                  setDetectingLeaf(false);
                }
              }}
            >
              {detectingLeaf ? "Scanning Leaf..." : "Capture & Detect Leaf Disease"}
            </button>
            {diseaseResult && (
              <div style={{ fontSize: 11, background: "#fff", padding: "8px 10px", borderRadius: 10, border: "1px solid #ece4dd" }}>
                <strong>{diseaseResult.diseaseClass}</strong>
                {diseaseResult.modelLoaded && ` · Confidence: ${Math.round(diseaseResult.confidence * 100)}%`}
              </div>
            )}

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#69625d", marginBottom: 6 }}>
                <span>{t.roverServoCamera}</span>
                <strong>{cameraServo}°</strong>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                {[
                  { label: t.roverServoUp, angle: 45 },
                  { label: t.roverServoCenter, angle: 90 },
                  { label: t.roverServoDown, angle: 135 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    className={cameraServo === preset.angle ? "button-primary" : "button-secondary"}
                    onClick={() => {
                      setCameraServo(preset.angle);
                      sendCommand("SET_SERVO", { servo: "camera", angle: preset.angle });
                    }}
                    style={{ padding: "8px 6px", fontSize: 11 }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#69625d", marginBottom: 6 }}>
                <span>{t.roverServoSensor}</span>
                <strong>{sensorServo}°</strong>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 6 }}>
                {[
                  { label: t.roverServoUp, angle: 45 },
                  { label: t.roverServoCenter, angle: 90 },
                  { label: t.roverServoDown, angle: 135 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    className={sensorServo === preset.angle ? "button-primary" : "button-secondary"}
                    onClick={() => {
                      setSensorServo(preset.angle);
                      sendCommand("SET_SERVO", { servo: "sensor_arm", angle: preset.angle });
                    }}
                    style={{ padding: "8px 6px", fontSize: 11 }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#69625d", marginBottom: 6 }}>
                <span>Soil Probe Plunger & Sampling</span>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 6 }}>
                <button className="button-secondary" style={{ padding: "8px 6px", fontSize: 11 }} onClick={() => sendCommand("PLUNGER_EXTEND")}>
                  Extend
                </button>
                <button className="button-secondary" style={{ padding: "8px 6px", fontSize: 11 }} onClick={() => sendCommand("PLUNGER_RETRACT")}>
                  Retract
                </button>
                <button className="button-secondary button-danger" style={{ padding: "8px 6px", fontSize: 11 }} onClick={() => sendCommand("PLUNGER_STOP")}>
                  Stop
                </button>
                <button className="button-primary" style={{ padding: "8px 6px", fontSize: 11 }} onClick={() => sendCommand("TRIGGER_SAMPLE")}>
                  Sample
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dedicated Teach & Repeat — Record & Replay Manual Path / Tasks */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Teach &amp; Repeat · Saved Rover Paths</h2>
            <p className="card-subtitle">
              Record manual movements, servos &amp; soil sampling, then replay the exact task autonomously
            </p>
          </div>
          {pathRecording && (
            <span className="status-pill" style={{ background: "#ffe8e8", color: "#c92a2a", padding: "6px 10px" }}>
              ● REC · {pathStepCount} steps
            </span>
          )}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", marginBottom: 12 }}>
          <input
            type="text"
            className="form-control"
            value={pathNameInput}
            onChange={(e) => setPathNameInput(e.target.value)}
            placeholder="Path name (e.g. Lane 1)"
            style={{ flex: "1 1 180px", maxWidth: 260, padding: "8px 10px", fontSize: 12 }}
          />
          {!pathRecording ? (
            <button
              className="button-primary"
              style={{ padding: "9px 14px", fontSize: 12 }}
              onClick={async () => {
                const res = await fetch("/api/rover/path", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ action: "start_record" }),
                });
                const j = await res.json();
                if (j.success) {
                  setPathRecording(true);
                  setPathStepCount(0);
                  onNotify("Recording started. Drive & operate the rover manually.");
                }
              }}
            >
              ● Start Recording
            </button>
          ) : (
            <button
              className="button-secondary button-danger"
              style={{ padding: "9px 14px", fontSize: 12 }}
              onClick={async () => {
                const res = await fetch("/api/rover/path", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    action: "stop_record",
                    name: pathNameInput.trim() || `Path ${savedPaths.length + 1}`,
                  }),
                });
                const j = await res.json();
                setPathRecording(false);
                if (j.success && j.path) {
                  setSavedPaths((prev) => [j.path, ...prev]);
                  setSelectedPathId(j.path.path_id);
                  onNotify(`Saved "${j.path.name}" (${j.path.point_count} steps).`);
                }
              }}
            >
              ■ Stop &amp; Save
            </button>
          )}
        </div>

        {savedPaths.length === 0 ? (
          <div style={{ fontSize: 12, color: "#918a85", background: "#faf7f4", padding: "12px 14px", borderRadius: 12 }}>
            No saved paths yet. Press <strong>Start Recording</strong>, drive the rover, then press <strong>Stop &amp; Save</strong>.
          </div>
        ) : (
          <div style={{ display: "grid", gap: 8 }}>
            {savedPaths.map((p) => (
              <div
                key={p.path_id}
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                  background: selectedPathId === p.path_id ? "#fff5f2" : "#faf7f4",
                  border: selectedPathId === p.path_id ? "1px solid #ffb8aa" : "1px solid #ece4dd",
                  padding: "10px 12px",
                  borderRadius: 12,
                }}
              >
                <div style={{ cursor: "pointer" }} onClick={() => setSelectedPathId(p.path_id)}>
                  <strong style={{ fontSize: 13, color: "#35312d" }}>{p.name}</strong>
                  <div style={{ fontSize: 11, color: "#918a85" }}>{p.point_count} recorded steps</div>
                </div>
                <div style={{ display: "flex", gap: 6 }}>
                  {!pathReplaying ? (
                    <button
                      className="button-primary"
                      style={{ padding: "7px 12px", fontSize: 11 }}
                      onClick={async () => {
                        setSelectedPathId(p.path_id);
                        const res = await fetch("/api/rover/path", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "replay", path_id: p.path_id }),
                        });
                        const j = await res.json();
                        if (j.success) {
                          setPathReplaying(true);
                          onNotify(`Replaying "${p.name}" autonomously.`);
                        }
                      }}
                    >
                      ▶ Replay
                    </button>
                  ) : (
                    <button
                      className="button-secondary button-danger"
                      style={{ padding: "7px 12px", fontSize: 11 }}
                      onClick={async () => {
                        await fetch("/api/rover/path", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "stop_replay" }),
                        });
                        setPathReplaying(false);
                        onNotify("Stopped replay.");
                      }}
                    >
                      ■ Stop
                    </button>
                  )}
                  <button
                    className="button-secondary"
                    style={{ padding: "7px 10px", fontSize: 11 }}
                    onClick={async () => {
                      const res = await fetch("/api/rover/path", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ action: "delete", path_id: p.path_id }),
                      });
                      const j = await res.json();
                      if (j.success) {
                        setSavedPaths((prev) => prev.filter((item) => item.path_id !== p.path_id));
                        onNotify(`Deleted "${p.name}".`);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Live NPK Soil Sensor & Irrigation / Nutrient Requirements */}
      <section className="card card-pad" style={{ marginTop: 16 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Live Soil NPK & Recommendations</h2>
            <p className="card-subtitle">Real-time RS485 soil probe + irrigation & nutrient advisory</p>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8 }}>
          {[
            { k: "Moisture", v: soilData?.moisturePct != null ? `${soilData.moisturePct}%` : "--" },
            { k: "Temp", v: soilData?.temperatureCelsius != null ? `${soilData.temperatureCelsius}°C` : "--" },
            { k: "pH", v: soilData?.ph != null ? `${soilData.ph}` : "--" },
            { k: "EC", v: soilData?.ecUsCm != null ? `${soilData.ecUsCm}` : "--" },
            { k: "N (mg/kg)", v: soilData?.nitrogenMgKg != null ? `${soilData.nitrogenMgKg}` : "--" },
            { k: "P (mg/kg)", v: soilData?.phosphorusMgKg != null ? `${soilData.phosphorusMgKg}` : "--" },
            { k: "K (mg/kg)", v: soilData?.potassiumMgKg != null ? `${soilData.potassiumMgKg}` : "--" },
          ].map((m) => (
            <div key={m.k} style={{ background: "#faf7f4", padding: "10px 12px", borderRadius: 12 }}>
              <div style={{ fontSize: 10, color: "#918a85" }}>{m.k}</div>
              <strong style={{ fontSize: 14, color: "#35312d" }}>{m.v}</strong>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 10, marginTop: 12 }}>
          <div style={{ background: "#eff8ed", padding: "10px 12px", borderRadius: 12, fontSize: 12 }}>
            <strong>Irrigation:</strong> {soilData?.irrigationRecommendation || "Waiting for sensor..."}
          </div>
          <div style={{ background: "#fff6e5", padding: "10px 12px", borderRadius: 12, fontSize: 12 }}>
            <strong>Nutrients:</strong> {soilData?.nutrientRecommendation || "Waiting for sensor..."}
          </div>
        </div>
      </section>

      {/* Safety Confirmation Modal */}
      {confirmModal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setConfirmModal(false);
          }}
        >
          <div className="modal" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
            <h2 id="confirm-title">
              {confirmType === "emergency" ? t.confirmEmergencyStop : t.confirmStartMission}
            </h2>
            <p>
              {confirmType === "emergency"
                ? t.roverConfirmEmergencyBody
                : `${t.roverConfirmStartBody} (${destination})`}
            </p>

            <label style={{ display: "flex", alignItems: "flex-start", gap: 8, fontSize: 11, color: "#69625d", lineHeight: 1.5, marginBottom: 16 }}>
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => setAcknowledged(e.target.checked)}
                style={{ accentColor: "#ff6b6b", marginTop: 2 }}
              />
              {t.roverConfirmCheck}
            </label>

            <div className="modal-actions">
              <button className="button-secondary" onClick={() => setConfirmModal(false)}>
                {t.cancel}
              </button>
              <button
                className={`button-primary${confirmType === "emergency" ? " button-danger" : ""}`}
                disabled={!acknowledged}
                onClick={executeConfirmedAction}
                style={!acknowledged ? { opacity: 0.55, cursor: "not-allowed" } : undefined}
              >
                {confirmType === "emergency" ? t.roverExecuteStop : t.roverStartPatrol}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
