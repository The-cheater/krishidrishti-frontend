"use client";

import { useEffect, useState } from "react";
import {
  Activity, Check, Droplets, FlaskConical, Leaf, LocateFixed,
  Map, MapPin, Plus, Settings2, Sprout, AlertTriangle
} from "lucide-react";
import { Translations } from "@/lib/i18n/translations";

interface FieldItem {
  id?: string;
  name: string;
  crop: string;
  acres: number;
  status: string;
  moisture: number;
  color?: string;
  bg?: string;
  nitrogen?: number;
  phosphorus?: number;
  potassium?: number;
}

interface SamplingPoint {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  description?: string;
}

interface Props {
  t: Translations;
  onNotify: (msg: string) => void;
  farmFields: FieldItem[];
  onAddField: (f: FieldItem) => void;
  onOpenRegisterModal: () => void;
}

export default function FieldsAndSoilView({
  t,
  onNotify,
  farmFields,
  onOpenRegisterModal,
}: Props) {
  const [selectedField, setSelectedField] = useState<string>(farmFields[0]?.name || "North Paddy Plot");
  const [samplingPoints, setSamplingPoints] = useState<SamplingPoint[]>([]);
  const [selectedPointId, setSelectedPointId] = useState<string>("");

  const currentField = farmFields.find((f) => f.name === selectedField) || farmFields[0];
  const isEastMeadow = selectedField.toLowerCase().includes("east");

  // Measured vs Predicted Values
  const rawN = currentField?.nitrogen ?? (isEastMeadow ? 28 : 42);
  const rawP = currentField?.phosphorus ?? (isEastMeadow ? 18 : 28);
  const rawK = currentField?.potassium ?? (isEastMeadow ? 138 : 186);
  const rawMoisture = currentField?.moisture ?? (isEastMeadow ? 32 : 68);

  const predN = isEastMeadow ? 27 : 44;
  const predP = isEastMeadow ? 17.5 : 30;
  const predK = isEastMeadow ? 135 : 190;

  const fertilizerNeeded = isEastMeadow;
  const fertilizerAmount = isEastMeadow ? 18 : 0;
  const irrigationNeeded = rawMoisture < 40;

  useEffect(() => {
    let active = true;
    if (currentField?.id) {
      fetch(`/api/fields/${currentField.id}/sampling-points`)
        .then((res) => res.json())
        .then((json) => {
          if (!active) return;
          if (json.success && Array.isArray(json.data) && json.data.length > 0) {
            setSamplingPoints(json.data);
            setSelectedPointId(json.data[0].id);
          } else {
            setSamplingPoints([
              {
                id: "default-sp-1",
                label: `${selectedField} - Station Alpha`,
                latitude: 37.7749,
                longitude: -122.4194,
                description: "Primary drip line reference",
              },
            ]);
            setSelectedPointId("default-sp-1");
          }
        })
        .catch(() => {
          if (!active) return;
          setSamplingPoints([
            {
              id: "default-sp-1",
              label: `${selectedField} - Station Alpha`,
              latitude: 37.7749,
              longitude: -122.4194,
              description: "Primary drip line reference",
            },
          ]);
        });
    } else {
      queueMicrotask(() => {
        if (!active) return;
        setSamplingPoints([
          {
            id: "default-sp-1",
            label: `${selectedField} - Station Alpha`,
            latitude: 37.7749,
            longitude: -122.4194,
            description: "Primary drip line reference",
          },
        ]);
        setSelectedPointId("default-sp-1");
      });
    }
    return () => {
      active = false;
    };
  }, [selectedField, currentField?.id]);

  const totalAcres = farmFields.reduce((sum, f) => sum + f.acres, 0);

  return (
    <div className="view-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">GEOSPATIAL DIGITAL TWIN & SOIL NUTRIENTS</div>
          <h1>{t.fieldsTitle}</h1>
          <p>{t.fieldsSubtitle}</p>
        </div>
        <button className="button-primary" onClick={onOpenRegisterModal}>
          <Plus size={14} /> {t.registerField}
        </button>
      </div>

      {/* Field Metrics Grid */}
      <div className="metric-grid">
        <div className="metric-card">
          <div className="metric-head">
            <span className="metric-label">Registered fields</span>
            <span className="metric-icon" style={{ background: "#fbf2e6", color: "#e69a4c" }}>
              <Map size={15} />
            </span>
          </div>
          <div className="metric-value">{farmFields.length}</div>
          <div className="metric-foot">Across your farm digital twin</div>
        </div>

        <div className="metric-card">
          <div className="metric-head">
            <span className="metric-label">{t.totalFarmArea}</span>
            <span className="metric-icon" style={{ background: "#edf8ed", color: "#5ab875" }}>
              <Sprout size={15} />
            </span>
          </div>
          <div className="metric-value">
            {totalAcres.toFixed(1)} <span style={{ fontSize: 11, color: "#9a938d" }}>{t.acres}</span>
          </div>
          <div className="metric-foot">Combined registered plots</div>
        </div>

        <div className="metric-card">
          <div className="metric-head">
            <span className="metric-label">Healthy fields</span>
            <span className="metric-icon" style={{ background: "#eef8ed", color: "#53ad72" }}>
              <Leaf size={15} />
            </span>
          </div>
          <div className="metric-value">
            {farmFields.filter((f) => f.status === "Healthy").length}
          </div>
          <div className="metric-foot">
            {farmFields.some((f) => f.status !== "Healthy") ? "1 needs water" : "All fields balanced"}
          </div>
        </div>

        <div className="metric-card">
          <div className="metric-head">
            <span className="metric-label">Active Sampling Points</span>
            <span className="metric-icon" style={{ background: "#eef4fb", color: "#649dd0" }}>
              <LocateFixed size={15} />
            </span>
          </div>
          <div className="metric-value">{samplingPoints.length}</div>
          <div className="metric-foot">GPS-referenced micro-stations</div>
        </div>
      </div>

      {/* Field Selector List */}
      <section className="card card-pad" style={{ marginBottom: 16 }}>
        <div className="card-header">
          <div>
            <h2 className="card-title">Select Field for Micro-Zone Analysis</h2>
            <p className="card-subtitle">Every reading is tied to its exact plot and coordinates</p>
          </div>
          <button className="button-secondary" onClick={() => onNotify("Field boundary editor active.")}>
            <Map size={13} /> {t.editBoundaries}
          </button>
        </div>

        <div className="field-list">
          {farmFields.map((field, idx) => (
            <button
              key={field.name}
              className="field-row"
              onClick={() => setSelectedField(field.name)}
              style={{
                width: "100%",
                textAlign: "left",
                background: selectedField === field.name ? "#fffaf7" : "white",
                borderColor: selectedField === field.name ? "#f2cdbd" : undefined,
                cursor: "pointer",
              }}
            >
              <div className="field-main">
                <span
                  className="field-thumb"
                  style={{
                    width: 42,
                    height: 42,
                    background: field.bg || (idx === 1 ? "#fff5df" : "#edf7ed"),
                    color: field.color || (idx === 1 ? "#bd8a2d" : "#51a567"),
                  }}
                >
                  <Sprout size={18} />
                </span>
                <div>
                  <strong>{field.name}</strong>
                  <small>{field.crop} · {field.acres} {t.acres} · Drip irrigation</small>
                </div>
              </div>

              <span className="field-status">
                <span className={`status-pill${field.status === "Healthy" ? "" : " warn"}`}>
                  <span style={{ width: 5, height: 5, borderRadius: "50%", background: "currentColor" }} />
                  {field.status}
                </span>
                <small>{field.moisture}% {t.soilMoisture}</small>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Geospatial Map and Micro-Zone Sampling */}
      <div className="section-grid">
        <section className="card card-pad">
          <div className="card-header">
            <div>
              <h2 className="card-title">{selectedField} · Field Boundary & Micro-Zones</h2>
              <p className="card-subtitle">GPS coordinates, rover position, and exact sampling stations</p>
            </div>
            <button className="icon-button" aria-label="Settings" onClick={() => onNotify("Map zoom adjusted.")}>
              <Settings2 size={14} />
            </button>
          </div>

          {/* SVG Map */}
          <div className="map-wrap wide-map" style={{ height: 260 }}>
            <svg viewBox="0 0 520 230" preserveAspectRatio="xMidYMid slice" style={{ width: "100%", height: "100%" }}>
              <defs>
                <pattern id="grid-sub" width="25" height="25" patternUnits="userSpaceOnUse">
                  <path d="M25 0H0V25" fill="none" stroke="#e0e8db" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="520" height="230" fill="#eff4ea" />
              <rect width="520" height="230" fill="url(#grid-sub)" />

              {/* Field Polygon */}
              <polygon
                points="110,40 340,30 380,120 310,185 140,165 95,95"
                fill="#d2e8c4"
                stroke="#549b50"
                strokeWidth="2.5"
              />

              {/* Rover live position */}
              <g transform="translate(240, 105)">
                <circle r="14" fill="#6bcb77" opacity=".25" />
                <circle r="7" fill="#6bcb77" stroke="#fff" strokeWidth="2" />
                <path d="M0-3v6M-3 0h6" stroke="#fff" strokeWidth="1.3" />
              </g>

              {/* Sampling Point markers */}
              <g fill="#e87454" stroke="#fff" strokeWidth="2">
                <circle cx="160" cy="80" r="5" />
                <circle cx="280" cy="70" r="5" />
                <circle cx="220" cy="140" r="5" />
              </g>

              <text x="180" y="55" fill="#6a7d65" fontSize="9" fontFamily="Arial,sans-serif" fontWeight="bold">
                {selectedField.toUpperCase()}
              </text>
            </svg>
          </div>

          <div className="map-legend">
            <span><i style={{ background: "#68b77a" }} /> Rover Live</span>
            <span><i style={{ background: "#e87454" }} /> Sampling Points (GPS Verified)</span>
            <span><i style={{ background: "#e8c654" }} /> Nutrient Zone</span>
          </div>
          <p className="map-caption">
            <LocateFixed size={12} /> 10.7867° N, 76.6548° E · {currentField?.acres || 4.2} {t.acres}
          </p>
        </section>

        {/* Measured vs Predicted Soil Health */}
        <section className="card card-pad">
          <div className="card-header">
            <div>
              <h2 className="card-title">Soil Nutrient Analysis (NPK)</h2>
              <p className="card-subtitle">Separate Raw Measured Readings vs ML Predictions</p>
            </div>
            <span className={`status-pill${fertilizerNeeded ? " warn" : ""}`}>
              {fertilizerNeeded ? "Fertilizer Recommended" : "Nutrients Optimal"}
            </span>
          </div>

          {/* Sampling Point Selector */}
          <div style={{ marginBottom: 12 }}>
            <label className="form-label" style={{ marginTop: 0 }}>Active Sampling Point</label>
            <select
              className="form-control"
              value={selectedPointId}
              onChange={(e) => setSelectedPointId(e.target.value)}
            >
              {samplingPoints.map((sp) => (
                <option key={sp.id} value={sp.id}>
                  {sp.label} ({sp.latitude.toFixed(4)}, {sp.longitude.toFixed(4)})
                </option>
              ))}
            </select>
          </div>

          {/* Table of Measured vs Predicted */}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nutrient</th>
                  <th>Raw Measured</th>
                  <th>ML Prediction</th>
                  <th>Optimal Range</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <span className="nutrient"><i style={{ background: "#e9a43c" }} /> {t.nitrogen}</span>
                  </td>
                  <td><b>{rawN} ppm</b></td>
                  <td style={{ color: predN < 35 ? "#c77c1d" : "#519e5d" }}>{predN} ppm</td>
                  <td>40–60 ppm</td>
                </tr>
                <tr>
                  <td>
                    <span className="nutrient"><i style={{ background: "#729fd1" }} /> {t.phosphorus}</span>
                  </td>
                  <td><b>{rawP} ppm</b></td>
                  <td>{predP} ppm</td>
                  <td>25–50 ppm</td>
                </tr>
                <tr>
                  <td>
                    <span className="nutrient"><i style={{ background: "#63b477" }} /> {t.potassium}</span>
                  </td>
                  <td><b>{rawK} ppm</b></td>
                  <td>{predK} ppm</td>
                  <td>150–250 ppm</td>
                </tr>
                <tr>
                  <td>
                    <span className="nutrient"><i style={{ background: "#43a8c7" }} /> {t.soilMoisture}</span>
                  </td>
                  <td><b>{rawMoisture}%</b></td>
                  <td style={{ color: rawMoisture < 40 ? "#c77c1d" : "#519e5d" }}>
                    {irrigationNeeded ? "Low (<40%)" : "Adequate"}
                  </td>
                  <td>45–70%</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Recommendation Box */}
          <div className="rec-list" style={{ marginTop: 14 }}>
            {fertilizerNeeded ? (
              <div className="rec-item">
                <span className="rec-icon" style={{ background: "#fff2e8", color: "#d88548" }}>
                  <FlaskConical size={14} />
                </span>
                <div>
                  <strong>{t.topUpNitrogen} in {selectedField}</strong>
                  <p>
                    Measured Nitrogen is {rawN} ppm. Our agronomic model recommends applying <b>{fertilizerAmount} kg/acre</b> Urea or organic compost before next watering.
                  </p>
                </div>
              </div>
            ) : (
              <div className="rec-item" style={{ background: "#f2f9f1", borderColor: "#e2eedf" }}>
                <span className="rec-icon" style={{ background: "#e3f3e1", color: "#459b52" }}>
                  <Check size={14} />
                </span>
                <div>
                  <strong>Nutrient Equilibrium Reached</strong>
                  <p>NPK levels are within target thresholds for {currentField?.crop}. No synthetic fertilizer application needed this cycle.</p>
                </div>
              </div>
            )}

            {irrigationNeeded ? (
              <div className="rec-item">
                <span className="rec-icon" style={{ background: "#e9f4fc", color: "#4f95c4" }}>
                  <Droplets size={14} />
                </span>
                <div>
                  <strong>{t.giveWater} ({rawMoisture}% moisture)</strong>
                  <p>Capacitive probe indicates soil water depletion. A 45-minute drip cycle is advised today.</p>
                </div>
              </div>
            ) : (
              <div className="rec-item" style={{ background: "#f2f9f1", borderColor: "#e2eedf" }}>
                <span className="rec-icon" style={{ background: "#e3f3e1", color: "#459b52" }}>
                  <Check size={14} />
                </span>
                <div>
                  <strong>{t.moistureHealthy}</strong>
                  <p>Soil water holding capacity is optimal ({rawMoisture}%). Next automated probe check in 12 hours.</p>
                </div>
              </div>
            )}
          </div>

          <button
            className="button-secondary"
            style={{ width: "100%", marginTop: 12 }}
            onClick={() => onNotify("Field observation log exported.")}
          >
            <Activity size={13} /> {t.viewHistory}
          </button>
        </section>
      </div>
    </div>
  );
}
