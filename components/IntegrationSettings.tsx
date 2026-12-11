"use client";

import { useEffect, useState } from "react";
import {
  Activity, Check, Cpu, Database, FileCode, Globe, Key, Lock, Radio,
  RefreshCw, Server, ShieldCheck, Wifi, AlertTriangle
} from "lucide-react";
import { Translations } from "@/lib/i18n/translations";

interface Props {
  t: Translations;
  onNotify: (msg: string) => void;
}

export default function IntegrationSettings({ t, onNotify }: Props) {
  const [loading, setLoading] = useState(false);
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<string>("DEMO_MODE");
  const [statusDetails, setStatusDetails] = useState<string>("");
  const [lastCheckTime, setLastCheckTime] = useState<string>("");

  const [form, setForm] = useState({
    connection_mode: "lan",
    rpi_base_url: "http://192.168.1.100:8000",
    rpi_device_id: "krishi-rover-01",
    rpi_api_key: "",
    esp32_base_url: "http://192.168.4.1",
    mqtt_broker_url: "mqtt://localhost",
    mqtt_port: "1883",
    mqtt_username: "",
    mqtt_password: "",
    mqtt_topic_prefix: "krishidrishti",
  });

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/integration/config");
      const json = await res.json();
      if (json.success && json.data) {
        setForm((prev) => ({ ...prev, ...json.data }));
      }
    } catch {
      // Keep defaults
    } finally {
      setLoading(false);
    }
  };

  const testConnection = async () => {
    setTesting(true);
    try {
      const res = await fetch("/api/integration/status");
      const json = await res.json();
      if (json.success) {
        setStatus(json.state || "CONNECTED");
        setStatusDetails(
          json.state === "CONNECTED"
            ? `Successfully verified heartbeat from ${json.adapterName}.`
            : json.state === "DEMO_MODE"
            ? "Operating in isolated demo simulation mode."
            : `Device unreachable: ${json.adapterName} reported ${json.state}.`
        );
        onNotify(`Status check: ${json.state}`);
      } else {
        setStatus("ERROR");
        setStatusDetails(json.error || "Failed to contact adapter");
      }
      setLastCheckTime(new Date().toLocaleTimeString());
    } catch (err: unknown) {
      setStatus("ERROR");
      const msg = err instanceof Error ? err.message : String(err);
      setStatusDetails(msg);
      onNotify("Connection check failed.");
    } finally {
      setTesting(false);
    }
  };

  const saveConfig = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/integration/config", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (json.success) {
        onNotify(t.connectionTested);
        await testConnection();
      } else {
        onNotify(`Error: ${json.error}`);
      }
    } catch {
      onNotify("Failed to save settings.");
    } finally {
      setLoading(false);
    }
  };

  const seedDemo = async () => {
    try {
      const res = await fetch("/api/simulation/seed", { method: "POST" });
      const json = await res.json();
      if (json.success) {
        onNotify("Demo farm, fields, and rover telemetry re-seeded.");
      }
    } catch {
      onNotify("Failed to seed demo data.");
    }
  };

  const clearDemo = async () => {
    try {
      const res = await fetch("/api/simulation/seed", { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        onNotify("All demo readings cleared. Only live sensor data will show.");
      }
    } catch {
      onNotify("Failed to clear demo data.");
    }
  };

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/integration/config").then((r) => r.json()),
      fetch("/api/integration/status").then((r) => r.json()),
    ])
      .then(([cfg, st]) => {
        if (!active) return;
        if (cfg.success && cfg.data) {
          setForm((prev) => ({ ...prev, ...cfg.data }));
        }
        if (st.success) {
          setStatus(st.state || "CONNECTED");
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const getStatusBadge = () => {
    if (status === "CONNECTED") {
      return <span className="status-pill connected"><Check size={11}/> {t.connected}</span>;
    }
    if (status === "DEMO_MODE") {
      return <span className="status-pill demo"><Radio size={11}/> {t.demoBadge}</span>;
    }
    if (status === "OFFLINE") {
      return <span className="status-pill offline"><AlertTriangle size={11}/> {t.offline}</span>;
    }
    if (status === "SYNCHRONIZING") {
      return <span className="status-pill warn"><RefreshCw size={11}/> {t.syncing}</span>;
    }
    return <span className="status-pill offline"><AlertTriangle size={11}/> {t.errorState}</span>;
  };

  return (
    <div className="view-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">HARDWARE ADAPTER & CLOUD BRIDGE</div>
          <h1>{t.integrationTitle}</h1>
          <p>{t.integrationSubtitle}</p>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {getStatusBadge()}
          <button className="button-secondary" onClick={testConnection} disabled={testing}>
            <RefreshCw size={13} className={testing ? "animate-spin" : ""}/> {t.testConnection}
          </button>
        </div>
      </div>

      {/* Status Card */}
      <section className="card card-pad" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Device Connection State</h2>
            <p className="card-subtitle">
              {statusDetails || "Checking hardware adapter status..."}
            </p>
          </div>
          {lastCheckTime && (
            <span style={{ fontSize: 9, color: "#9a938d", fontFamily: "var(--satoshi)" }}>
              Last checked: {lastCheckTime}
            </span>
          )}
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", fontSize: 9, color: "#69635e" }}>
          <span><Server size={12} style={{ verticalAlign: "middle", marginRight: 4, color: "#54a867" }}/> Device: <b>{form.rpi_device_id}</b></span>
          <span><Radio size={12} style={{ verticalAlign: "middle", marginRight: 4, color: "#d87948" }}/> Mode: <b>{form.connection_mode.toUpperCase()}</b></span>
          <span><ShieldCheck size={12} style={{ verticalAlign: "middle", marginRight: 4, color: "#5297cb" }}/> Safety Lock: <b>ACTIVE</b> (Motor power disabled in demo)</span>
        </div>
      </section>

      {/* Main Settings Form */}
      <div className="section-grid">
        <section className="card card-pad">
          <div className="card-header">
            <div>
              <h2 className="card-title">Connection Parameters</h2>
              <p className="card-subtitle">Choose how KRISHIDRISHTI reaches your rover</p>
            </div>
            <Cpu size={16} color="#d98060" />
          </div>

          <label className="form-label">{t.connectionMode}</label>
          <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
            {[
              { id: "lan", label: "Local Wi-Fi / LAN (FastAPI)" },
              { id: "esp32", label: "PaddyRover ESP32 · Local Wi-Fi" },
              { id: "cloud", label: "Cellular / Cloud (MQTT)" },
              { id: "demo", label: "Offline Demo Simulation" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setForm({ ...form, connection_mode: m.id })}
                style={{
                  flex: 1,
                  padding: "9px 6px",
                  borderRadius: 10,
                  fontSize: 9,
                  fontFamily: "var(--satoshi)",
                  fontWeight: 700,
                  border: form.connection_mode === m.id ? "1.5px solid #ff6b6b" : "1px solid #ebe5df",
                  background: form.connection_mode === m.id ? "#fff0eb" : "#fff",
                  color: form.connection_mode === m.id ? "#e8595a" : "#726d69",
                  cursor: "pointer",
                }}
              >
                {m.label}
              </button>
            ))}
          </div>

          {form.connection_mode === "lan" && (
            <div className="config-grid">
              <div>
                <label className="form-label" htmlFor="rpi-url">
                  <Globe size={11} style={{ verticalAlign: "middle", marginRight: 4 }}/>
                  {t.rpiIpAddress}
                </label>
                <input
                  id="rpi-url"
                  className="form-control"
                  value={form.rpi_base_url}
                  onChange={(e) => setForm({ ...form, rpi_base_url: e.target.value })}
                  placeholder="http://192.168.1.100:8000"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="rpi-device-id">
                  <Cpu size={11} style={{ verticalAlign: "middle", marginRight: 4 }}/>
                  Device External ID
                </label>
                <input
                  id="rpi-device-id"
                  className="form-control"
                  value={form.rpi_device_id}
                  onChange={(e) => setForm({ ...form, rpi_device_id: e.target.value })}
                  placeholder="krishi-rover-01"
                />
              </div>
              <div style={{ gridColumn: "1 / -1" }}>
                <label className="form-label" htmlFor="rpi-api-key">
                  <Key size={11} style={{ verticalAlign: "middle", marginRight: 4 }}/>
                  {t.apiKey}
                </label>
                <input
                  id="rpi-api-key"
                  type="password"
                  className="form-control"
                  value={form.rpi_api_key}
                  onChange={(e) => setForm({ ...form, rpi_api_key: e.target.value })}
                  placeholder="Optional bearer token for FastAPI endpoints"
                />
              </div>
            </div>
          )}

          {form.connection_mode === "esp32" && (
            <div className="esp32-setup">
              <label className="form-label" htmlFor="esp32-url">
                <Wifi size={11} style={{ verticalAlign: "middle", marginRight: 4 }} />
                ESP32 address on your local Wi-Fi
              </label>
              <input
                id="esp32-url"
                className="form-control"
                inputMode="url"
                value={form.esp32_base_url}
                onChange={(e) => setForm({ ...form, esp32_base_url: e.target.value })}
                placeholder="http://192.168.4.1"
              />
              <p>
                If connected to the rover’s own <b>PaddyRover</b> access point, use <code>http://192.168.4.1</code>.
                If both devices use your farm router, use the IP printed when the ESP32 joins Wi-Fi. Save, then test.
              </p>
              <p className="esp32-warning">
                This app server must be on the same local network as the ESP32. The firmware API has no login or HTTPS; do not expose it to the internet.
              </p>
            </div>
          )}

          {form.connection_mode === "cloud" && (
            <div className="config-grid">
              <div>
                <label className="form-label" htmlFor="mqtt-url">{t.mqttBrokerUrl}</label>
                <input
                  id="mqtt-url"
                  className="form-control"
                  value={form.mqtt_broker_url}
                  onChange={(e) => setForm({ ...form, mqtt_broker_url: e.target.value })}
                  placeholder="mqtt://broker.hivemq.com"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="mqtt-port">{t.mqttPort}</label>
                <input
                  id="mqtt-port"
                  className="form-control"
                  value={form.mqtt_port}
                  onChange={(e) => setForm({ ...form, mqtt_port: e.target.value })}
                  placeholder="1883"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="mqtt-prefix">{t.mqttTopicPrefix}</label>
                <input
                  id="mqtt-prefix"
                  className="form-control"
                  value={form.mqtt_topic_prefix}
                  onChange={(e) => setForm({ ...form, mqtt_topic_prefix: e.target.value })}
                  placeholder="krishidrishti"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="mqtt-user">MQTT Username</label>
                <input
                  id="mqtt-user"
                  className="form-control"
                  value={form.mqtt_username}
                  onChange={(e) => setForm({ ...form, mqtt_username: e.target.value })}
                  placeholder="Optional broker user"
                />
              </div>
              <p className="esp32-warning" style={{ gridColumn: "1 / -1" }}>
                Cellular/cloud MQTT is a future bridge path here. This app’s current MQTT adapter does not yet connect to a broker or deliver commands.
              </p>
            </div>
          )}

          {form.connection_mode === "demo" && (
            <div style={{ background: "#fffaf2", border: "1px solid #f6e9cb", borderRadius: 12, padding: 12, margin: "10px 0" }}>
              <p style={{ margin: 0, fontSize: 9.5, color: "#8a6d25", lineHeight: 1.6 }}>
                <strong>Demo Simulation Mode is Active.</strong> Realistic rover telemetry, NPK nutrient samples, soil moisture, and leaf disease detections are generated for testing. All values are strictly tagged with <code>isDemo: true</code>.
              </p>
            </div>
          )}

          <div style={{ marginTop: 18, display: "flex", gap: 9 }}>
            <button className="button-primary" onClick={saveConfig} disabled={loading}>
              <Check size={13}/> {t.saveSettings}
            </button>
            <button className="button-secondary" onClick={testConnection} disabled={testing}>
              <Wifi size={13}/> {t.testConnection}
            </button>
          </div>
        </section>

        {/* Integration Architecture & Controls */}
        <section className="card card-pad">
          <div className="card-header">
            <div>
              <h2 className="card-title">Developer & Hardware Reference</h2>
              <p className="card-subtitle">Predefined contracts & simulation tools</p>
            </div>
            <FileCode size={16} color="#7998b5" />
          </div>

          <div className="notice-list">
            <div className="notice-item">
              <span className="rec-icon" style={{ background: "#eff8ed", color: "#4f9b5a" }}>
                <Check size={14}/>
              </span>
              <div>
                <strong>Versioned JSON Contracts</strong>
                <p>Telemetry, NPK, irrigation, leaf classification and rover commands defined in <code>docs/contracts/</code>.</p>
              </div>
            </div>

            <div className="notice-item">
              <span className="rec-icon" style={{ background: "#edf4fb", color: "#4e8dbf" }}>
                <Cpu size={14}/>
              </span>
              <div>
                <strong>Hardware Adapter Interface</strong>
                <p>FastAPI LAN, Cloud MQTT, and Mock adapters share the identical <code>IHardwareAdapter</code> interface.</p>
              </div>
            </div>

            <div className="notice-item">
              <span className="rec-icon" style={{ background: "#fbf3eb", color: "#c67b36" }}>
                <Lock size={14}/>
              </span>
              <div>
                <strong>Motor Safety Gate</strong>
                <p>Physical motor movements remain locked until a verified physical Raspberry Pi adapter is active.</p>
              </div>
            </div>
          </div>

          <div style={{ marginTop: 18, borderTop: "1px solid #f2ede8", paddingTop: 14 }}>
            <strong style={{ fontFamily: "var(--satoshi)", fontSize: 10, display: "block", marginBottom: 8 }}>
              Simulation Data Controls
            </strong>
            <div style={{ display: "flex", gap: 8 }}>
              <button className="button-secondary" onClick={seedDemo} style={{ flex: 1 }}>
                <Database size={12}/> Seed Demo Records
              </button>
              <button className="button-secondary button-danger" onClick={clearDemo} style={{ flex: 1 }}>
                <Activity size={12}/> Clear Demo Data
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
