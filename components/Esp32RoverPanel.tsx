"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Camera, CircleStop,
  Droplets, RefreshCw, ShieldAlert, Signal, Thermometer, Wifi,
} from "lucide-react";

interface Props {
  onNotify: (message: string) => void;
}

interface RoverState {
  net: { mode: string; ip: string };
  drive: { moving: boolean };
  servo: {
    ok: boolean;
    s: Array<{ n: string; a: number; lo: number; hi: number; home: number }>;
  };
}

interface SensorState {
  air: {
    ok: boolean;
    status: string;
    temp_c: number | null;
    humidity_pct: number | null;
    age_ms: number | null;
  };
  soil: {
    ok: boolean;
    status: string;
    moisture_pct: number | null;
    temp_c: number | null;
    ec_us_cm: number | null;
    ph: number | null;
    n_mg_kg: number | null;
    p_mg_kg: number | null;
    k_mg_kg: number | null;
    age_ms: number | null;
  };
}

const fieldValue = (value: number | null | undefined, unit = "") =>
  value === null || value === undefined ? "—" : `${value}${unit}`;

export default function Esp32RoverPanel({ onNotify }: Props) {
  const [rover, setRover] = useState<RoverState | null>(null);
  const [sensors, setSensors] = useState<SensorState | null>(null);
  const [connected, setConnected] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");
  const [speed, setSpeed] = useState(100);
  const [samplerSpeed, setSamplerSpeed] = useState(140);
  const [samplerSeconds, setSamplerSeconds] = useState(1);
  const [servoAngles, setServoAngles] = useState([90, 90, 90]);
  const [lastRead, setLastRead] = useState<Date | null>(null);
  const holdStop = useRef(false);
  const keepAliveTimer = useRef<number | null>(null);
  const requestQueue = useRef<Promise<void>>(Promise.resolve());

  const updateState = useCallback((data: unknown) => {
    if (!data || typeof data !== "object" || !("drive" in data) || !("net" in data)) return;
    const state = data as RoverState;
    setRover(state);
    setServoAngles(state.servo.s.map((servo) => servo.a));
  }, []);

  const read = useCallback(async (action: string) => {
    const url = new URL("/api/rover/esp32", window.location.origin);
    url.searchParams.set("action", action);
    const response = await fetch(url, { cache: "no-store" });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.error || "Could not read the rover.");
    }
    return result.data as unknown;
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [state, sensorData] = await Promise.all([read("state"), read("sensors")]);
      updateState(state);
      setSensors(sensorData as SensorState);
      setConnected(true);
      setError("");
      setLastRead(new Date());
    } catch {
      setConnected(false);
      setError("Could not reach the rover. Check Wi-Fi and the rover address in Settings.");
    } finally {
      setChecking(false);
    }
  }, [read, updateState]);

  const control = useCallback((action: string, input: Record<string, unknown> = {}) => {
    const task = requestQueue.current
      .catch(() => undefined)
      .then(async () => {
        const response = await fetch("/api/rover/esp32", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action, ...input }),
        });
        const result = await response.json();
        if (!response.ok || !result.success) {
          throw new Error(result.error || "The rover did not accept that action.");
        }
        updateState(result.data);
        setError("");
      })
      .catch(() => {
        const message = "That action did not go through. Check the rover connection and try again.";
        setError(message);
        onNotify(message);
      });
    requestQueue.current = task;
    return task;
  }, [onNotify, updateState]);

  const stopHolding = useCallback(() => {
    if (!holdStop.current) return;
    holdStop.current = false;
    if (keepAliveTimer.current !== null) {
      window.clearInterval(keepAliveTimer.current);
      keepAliveTimer.current = null;
    }
    void control("drive", { command: "S", speed });
  }, [control, speed]);

  const startMoving = (command: "F" | "B" | "L" | "R") => {
    if (!connected || holdStop.current) return;
    holdStop.current = true;
    void control("drive", { command, speed });
    keepAliveTimer.current = window.setInterval(() => void control("keepalive"), 500);
  };

  const stopAll = () => {
    if (holdStop.current) stopHolding();
    void control("stop");
  };

  useEffect(() => {
    const firstCheck = window.setTimeout(() => void refresh(), 0);
    const interval = window.setInterval(() => void refresh(), 5000);
    const stopWhenHidden = () => {
      if (document.visibilityState === "hidden") stopHolding();
    };
    window.addEventListener("blur", stopHolding);
    document.addEventListener("visibilitychange", stopWhenHidden);
    return () => {
      window.clearTimeout(firstCheck);
      window.clearInterval(interval);
      window.removeEventListener("blur", stopHolding);
      document.removeEventListener("visibilitychange", stopWhenHidden);
      stopHolding();
    };
  }, [refresh, stopHolding]);

  const moveSampler = (command: "E" | "R" | "S") =>
    control("plunger", {
      command,
      speed: samplerSpeed,
      durationMs: command === "S" ? 0 : samplerSeconds * 1000,
    });

  const setCameraPosition = (channel: number, angle: number) => {
    const servo = rover?.servo.s[channel];
    if (!servo) return;
    const safeAngle = Math.min(servo.hi, Math.max(servo.lo, angle));
    setServoAngles((current) => current.map((value, index) => index === channel ? safeAngle : value));
    void control("servo", { channel, angle: safeAngle, speed: 60 });
  };

  const readSensor = async (id: "air" | "soil") => {
    try {
      const result = await read(id === "air" ? "air-test" : "soil-test") as {
        ok?: boolean;
        data?: SensorState;
      };
      if (result.data) setSensors(result.data);
      else if (result.ok) await refresh();
      setLastRead(new Date());
      onNotify(result.ok ? "Sensor reading updated." : "No new reading. Check the sensor connection.");
    } catch {
      setError("Could not read this sensor. Check that the rover is stopped and the sensor is connected.");
      onNotify("Could not read this sensor. Check the rover and try again.");
    }
  };

  const sensorStatus = (ok: boolean | undefined, status: string | undefined) => {
    if (ok) return "Working";
    if (!status || status === "not read yet") return "Waiting for reading";
    return "Check sensor";
  };

  return (
    <div className="view-enter farmer-rover">
      <div className="page-heading farmer-rover-heading">
        <div>
          <div className="eyebrow">YOUR ROVER</div>
          <h1>Rover controls</h1>
          <p>Move your rover, check the soil, and use the sampler.</p>
        </div>
        <span className={`status-pill ${connected ? "connected" : "offline"}`} role="status">
          <Signal size={12} /> {checking ? "Checking…" : connected ? "Rover connected" : "Rover not connected"}
        </span>
      </div>

      <div className="farmer-rover-note">
        <ShieldAlert size={16} />
        <span>Use the rover only when you can see it. Let go of a direction button to stop. Keep people clear while it moves.</span>
      </div>
      {!connected && (
        <div className="demo-banner" role="status">
          {error || "Check that your phone and rover are on the same Wi-Fi, then check the rover address in Settings."}
        </div>
      )}

      <div className="farmer-rover-layout">
        <section className="card card-pad farmer-drive-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Drive</h2>
              <p className="card-subtitle">Press and hold a direction. Let go to stop.</p>
            </div>
            <Wifi size={17} color="#629b67" />
          </div>
          <label className="form-label" htmlFor="farmer-drive-speed">Speed · {Math.round(speed * 100 / 255)}%</label>
          <input
            id="farmer-drive-speed"
            type="range"
            min="0"
            max="255"
            value={speed}
            disabled={!connected}
            onChange={(event) => setSpeed(Number(event.target.value))}
          />
          <div className="farmer-drive-pad">
            <span />
            <button type="button" disabled={!connected} aria-label="Forward" onPointerDown={(event) => { event.preventDefault(); startMoving("F"); }} onPointerUp={stopHolding} onPointerCancel={stopHolding} onLostPointerCapture={stopHolding} onPointerLeave={(event) => { if (event.buttons) stopHolding(); }}><ArrowUp /><small>Forward</small></button>
            <span />
            <button type="button" disabled={!connected} aria-label="Turn left" onPointerDown={(event) => { event.preventDefault(); startMoving("L"); }} onPointerUp={stopHolding} onPointerCancel={stopHolding} onLostPointerCapture={stopHolding} onPointerLeave={(event) => { if (event.buttons) stopHolding(); }}><ArrowLeft /><small>Left</small></button>
            <button type="button" className="farmer-drive-stop" disabled={!connected} aria-label="Stop rover" onClick={stopAll}><CircleStop /><small>Stop</small></button>
            <button type="button" disabled={!connected} aria-label="Turn right" onPointerDown={(event) => { event.preventDefault(); startMoving("R"); }} onPointerUp={stopHolding} onPointerCancel={stopHolding} onLostPointerCapture={stopHolding} onPointerLeave={(event) => { if (event.buttons) stopHolding(); }}><ArrowRight /><small>Right</small></button>
            <span />
            <button type="button" disabled={!connected} aria-label="Reverse" onPointerDown={(event) => { event.preventDefault(); startMoving("B"); }} onPointerUp={stopHolding} onPointerCancel={stopHolding} onLostPointerCapture={stopHolding} onPointerLeave={(event) => { if (event.buttons) stopHolding(); }}><ArrowDown /><small>Reverse</small></button>
            <span />
          </div>
          <button type="button" className="button-secondary button-danger farmer-stop-all" disabled={!connected} onClick={stopAll}>
            <CircleStop size={15} /> Stop rover
          </button>
        </section>

        <section className="card card-pad farmer-camera-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Camera</h2>
              <p className="card-subtitle">Live video is not connected on this rover yet.</p>
            </div>
            <Camera size={17} color="#d98060" />
          </div>
          <div className="farmer-camera-placeholder">
            <Camera size={27} />
            <strong>No live picture</strong>
            <span>A camera and video connection are needed to show live pictures here.</span>
          </div>
          <div className="farmer-camera-controls">
            <span>Move camera</span>
            <div className="farmer-camera-row">
              <button type="button" className="button-secondary" disabled={!connected || !rover?.servo.ok} onClick={() => setCameraPosition(0, servoAngles[0] - 10)}>Left</button>
              <button type="button" className="button-secondary" disabled={!connected || !rover?.servo.ok} onClick={() => setCameraPosition(0, servoAngles[0] + 10)}>Right</button>
              <button type="button" className="button-secondary" disabled={!connected || !rover?.servo.ok} onClick={() => setCameraPosition(1, servoAngles[1] + 10)}>Up</button>
              <button type="button" className="button-secondary" disabled={!connected || !rover?.servo.ok} onClick={() => setCameraPosition(1, servoAngles[1] - 10)}>Down</button>
            </div>
            <button type="button" className="link-button" disabled={!connected || !rover?.servo.ok} onClick={() => void control("servo", { command: "home" })}>Center camera</button>
            <div className="farmer-camera-controls">
              <span>Side-to-side arm</span>
              <div className="farmer-camera-row">
                <button type="button" className="button-secondary" disabled={!connected || !rover?.servo.ok} onClick={() => setCameraPosition(2, servoAngles[2] - 10)}>Left</button>
                <button type="button" className="button-secondary" disabled={!connected || !rover?.servo.ok} onClick={() => setCameraPosition(2, servoAngles[2] + 10)}>Right</button>
              </div>
            </div>
          </div>
          {connected && !rover?.servo.ok && <p className="farmer-rover-help">Camera movement is unavailable because the movement unit is not connected.</p>}
        </section>

        <section className="card card-pad farmer-sensors-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Weather and soil</h2>
              <p className="card-subtitle">Latest readings from the rover’s sensors.</p>
            </div>
            <button type="button" className="link-button" disabled={!connected} onClick={() => void refresh()}><RefreshCw size={12} /> Update</button>
          </div>
          <div className="farmer-reading-block">
            <div className="farmer-reading-heading"><Thermometer size={14} /><strong>Air</strong><span>{sensorStatus(sensors?.air.ok, sensors?.air.status)}</span></div>
            <div className="farmer-reading-values">
              <div><small>Temperature</small><b>{fieldValue(sensors?.air.temp_c, " °C")}</b></div>
              <div><small>Humidity</small><b>{fieldValue(sensors?.air.humidity_pct, "%")}</b></div>
            </div>
            <button type="button" className="link-button" disabled={!connected} onClick={() => void readSensor("air")}>Check air sensor</button>
          </div>
          <div className="farmer-reading-block">
            <div className="farmer-reading-heading"><Droplets size={14} /><strong>Soil</strong><span>{sensorStatus(sensors?.soil.ok, sensors?.soil.status)}</span></div>
            <div className="farmer-reading-values">
              <div><small>Moisture</small><b>{fieldValue(sensors?.soil.moisture_pct, "%")}</b></div>
              <div><small>Temperature</small><b>{fieldValue(sensors?.soil.temp_c, " °C")}</b></div>
              <div><small>Nitrogen</small><b>{fieldValue(sensors?.soil.n_mg_kg, " mg/kg")}</b></div>
              <div><small>Phosphorus</small><b>{fieldValue(sensors?.soil.p_mg_kg, " mg/kg")}</b></div>
              <div><small>Potassium</small><b>{fieldValue(sensors?.soil.k_mg_kg, " mg/kg")}</b></div>
              <div><small>Soil pH</small><b>{fieldValue(sensors?.soil.ph)}</b></div>
            </div>
            <button type="button" className="link-button" disabled={!connected || Boolean(rover?.drive.moving)} onClick={() => void readSensor("soil")}>Check soil sensor</button>
          </div>
          <p className="farmer-rover-help">
            {lastRead ? `Updated ${lastRead.toLocaleTimeString()}. ` : ""}
            Readings can be unavailable if a sensor is disconnected. Probe labels can vary by model. Ask an adviser before changing fertilizer or watering based on one reading.
          </p>
        </section>

        <section className="card card-pad farmer-sampler-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Soil sampler</h2>
              <p className="card-subtitle">Move the sampler a short distance.</p>
            </div>
            <Droplets size={17} color="#629b67" />
          </div>
          <label className="form-label" htmlFor="sampler-time">Move time · {samplerSeconds} sec</label>
          <input
            id="sampler-time"
            type="range"
            min="1"
            max="5"
            step="1"
            value={samplerSeconds}
            disabled={!connected}
            onChange={(event) => setSamplerSeconds(Number(event.target.value))}
          />
          <label className="form-label" htmlFor="sampler-speed">Sampler speed</label>
          <input
            id="sampler-speed"
            type="range"
            min="0"
            max="255"
            value={samplerSpeed}
            disabled={!connected}
            onChange={(event) => setSamplerSpeed(Number(event.target.value))}
          />
          <div className="farmer-camera-row farmer-sampler-buttons">
            <button type="button" className="button-secondary" disabled={!connected} onClick={() => void moveSampler("E")}>Lower sampler</button>
            <button type="button" className="button-secondary" disabled={!connected} onClick={() => void moveSampler("R")}>Raise sampler</button>
            <button type="button" className="button-secondary button-danger" disabled={!connected} onClick={() => void moveSampler("S")}>Stop sampler</button>
          </div>
          <p className="farmer-rover-help">Keep clear of moving parts. Stop if the sampler reaches its limit or meets resistance.</p>
        </section>
      </div>

      {error && <p className="esp32-error" role="alert">{error}</p>}
    </div>
  );
}
