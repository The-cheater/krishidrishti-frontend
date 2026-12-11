"use client";

import {
  Activity, AlertTriangle, ArrowDownRight, ArrowRight, ArrowUpRight, Bell,
  CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, CloudOff, Compass,
  Download, Droplets, FileText, FlaskConical, Globe, Home, Leaf, LocateFixed, Map,
  MapPin, MoreHorizontal, Navigation, Pause, Play, Plus, Radio, ScanLine,
  Settings2, ShieldAlert, Sprout, Square, Sun, Tractor, Upload, Wifi, X, Zap
} from "lucide-react";
import Image from "next/image";
import { type ChangeEvent, type FormEvent, useEffect, useState } from "react";
import { translations, Locale, Translations } from "@/lib/i18n/translations";
import IntegrationSettings from "@/components/IntegrationSettings";
import CropHealthView from "@/components/CropHealthView";
import FieldsAndSoilView from "@/components/FieldsAndSoilView";
import RoverControlView from "@/components/RoverControlView";

type View = "Overview" | "My Fields" | "Rover" | "Crop Health" | "Reports" | "Settings";
type Field = {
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
};

const initialFields: Field[] = [
  { name: "North Paddy Plot", crop: "Paddy · Flowering", acres: 4.2, status: "Healthy", moisture: 68, color: "#51a567", bg: "#edf7ed" },
  { name: "East Meadow", crop: "Wheat · Vegetative", acres: 6.8, status: "Needs water", moisture: 32, color: "#bd8a2d", bg: "#fff5df" },
  { name: "River Bend", crop: "Maize · Early growth", acres: 3.5, status: "Healthy", moisture: 74, color: "#51a567", bg: "#edf7ed" },
];

function LogoMark({ size = 22 }: { size?: number }) {
  return <Sprout size={size} strokeWidth={2.2} aria-hidden="true" />;
}

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? "mobile-brand" : "brand"}>
      <span className="brand-mark"><LogoMark size={compact ? 19 : 23} /></span>
      <span>
        <span className="brand-name">KRISHIDRISHTI</span>
        {!compact && <span className="brand-tag">YOUR FARM, YOUR DIGITAL TWIN</span>}
      </span>
    </div>
  );
}

function IconButton({ label, children, onClick }: { label: string; children: React.ReactNode; onClick?: () => void }) {
  return <button className="icon-button" aria-label={label} title={label} onClick={onClick}>{children}</button>;
}

function FarmIllustration() {
  return (
    <div className="hero-art" aria-hidden="true">
      <svg viewBox="0 0 650 240" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id="fieldFade" x1="0" x2="1"><stop stopColor="#304b36" /><stop offset="1" stopColor="#304b36" stopOpacity=".05" /></linearGradient>
          <pattern id="rows" width="31" height="31" patternTransform="rotate(-27)" patternUnits="userSpaceOnUse"><path d="M 0 0 L 0 31" stroke="#a8d28a" strokeOpacity=".36" strokeWidth="9" /></pattern>
        </defs>
        <rect width="650" height="240" fill="url(#fieldFade)" />
        <path d="M102 240 300 -10h345v250Z" fill="#466f43" opacity=".8" />
        <path d="M102 240 300 -10h345v250Z" fill="url(#rows)" opacity=".74" />
        <path d="M187 240 357 -10M322 240 469 -10M452 240 574 -10" stroke="#d3e6a2" strokeOpacity=".34" strokeWidth="3" />
        <path d="M225 0c-17 63 50 99 4 149s4 71-23 91" fill="none" stroke="#e1cf9c" strokeOpacity=".64" strokeWidth="13" />
        <path d="M225 0c-17 63 50 99 4 149s4 71-23 91" fill="none" stroke="#f8e9be" strokeOpacity=".3" strokeWidth="2" strokeDasharray="4 7" />
        <circle cx="205" cy="199" r="13" fill="#fff" fillOpacity=".2" /><circle cx="205" cy="199" r="5" fill="#ffd93d" />
      </svg>
    </div>
  );
}

function MiniMap({ wide = false, fieldName = "North Paddy Plot" }: { wide?: boolean; fieldName?: string }) {
  return (
    <div className={`map-wrap${wide ? " wide-map" : ""}`}>
      <svg viewBox="0 0 520 230" role="img" aria-label="Geospatial field boundary and sampling locations" preserveAspectRatio="xMidYMid slice">
        <defs>
          <pattern id="map-grid" width="27" height="27" patternUnits="userSpaceOnUse"><path d="M27 0H0V27" fill="none" stroke="#dfe8d8" strokeWidth="1" /></pattern>
          <pattern id="field-lines" width="18" height="18" patternTransform="rotate(22)" patternUnits="userSpaceOnUse"><path d="M0 0V18" stroke="#8ebd7d" strokeWidth="6" opacity=".34" /></pattern>
        </defs>
        <rect width="520" height="230" fill="#eff4e9" /><rect width="520" height="230" fill="url(#map-grid)" />
        <path d="M0 190 120 156 238 172 344 138 520 157v73H0Z" fill="#dfead7" />
        <path d="M-5 49c78 19 95 18 153 53 35 21 67 23 109 14 48-10 87 0 122 24 48 32 75 29 141 17" fill="none" stroke="#c7e4ea" strokeWidth="20" opacity=".85" />
        <path d="M-5 49c78 19 95 18 153 53 35 21 67 23 109 14 48-10 87 0 122 24 48 32 75 29 141 17" fill="none" stroke="#a9d2dc" strokeWidth="1.5" strokeDasharray="5 6" />
        <path d="M103 32 281 24 344 63 324 142 201 163 119 133Z" fill="#cfe5bf" stroke="#5d9c58" strokeWidth="2.5" />
        <path d="M103 32 281 24 344 63 324 142 201 163 119 133Z" fill="url(#field-lines)" />
        <path d="m254 36 62 3 19 25-16 32-52-4-25-24Z" fill="#f3d982" opacity=".53" />
        <path d="m126 91 56-26 35 29-19 53-45-7Z" fill="#8dc68c" opacity=".45" />
        <g fill="#e87454" stroke="#fff" strokeWidth="2"><circle cx="184" cy="96" r="5"/><circle cx="256" cy="83" r="5"/><circle cx="278" cy="119" r="5"/></g>
        <g transform="translate(219 99)"><circle r="14" fill="#6bcb77" opacity=".2"/><circle r="7" fill="#6bcb77" stroke="#fff" strokeWidth="2"/><path d="M0-3v6M-3 0h6" stroke="#fff" strokeWidth="1.3"/></g>
        <g fill="#7a8a73" fontFamily="Arial,sans-serif" fontSize="8"><text x="179" y="52">{fieldName.toUpperCase()}</text><text x="354" y="60">River Rd.</text><text x="45" y="176">MILL CREEK</text></g>
      </svg>
    </div>
  );
}

function TrendChart() {
  return (
    <div className="chart-wrap">
      <svg viewBox="0 0 560 170" role="img" aria-label="Soil moisture and temperature trends">
        <defs><linearGradient id="area" x1="0" x2="0" y1="0" y2="1"><stop stopColor="#6bcb77" stopOpacity=".19"/><stop offset="1" stopColor="#6bcb77" stopOpacity="0"/></linearGradient></defs>
        {[24,59,94,129].map(y => <line key={y} x1="35" y1={y} x2="548" y2={y} className="chart-grid" />)}
        <g className="chart-label"><text x="0" y="27">80%</text><text x="0" y="62">60%</text><text x="0" y="97">40%</text><text x="0" y="132">20%</text>
          {["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map((day,i)=><text key={day} x={52+i*78} y="160">{day}</text>)}
        </g>
        <path d="M48 72 C75 79 92 59 126 62 S176 79 204 68 S258 51 282 60 S334 73 360 64 S411 57 438 70 S492 76 536 56 L536 139 L48 139Z" fill="url(#area)" />
        <path d="M48 72 C75 79 92 59 126 62 S176 79 204 68 S258 51 282 60 S334 73 360 64 S411 57 438 70 S492 76 536 56" fill="none" stroke="#63bd75" strokeWidth="3" strokeLinecap="round" />
        <path d="M48 105 C78 100 97 111 126 101 S176 91 204 98 S254 110 282 101 S332 97 360 103 S411 94 438 100 S492 106 536 91" fill="none" stroke="#f1b859" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round" />
        <g fill="#fff" stroke="#63bd75" strokeWidth="2">{[[48,72],[126,62],[204,68],[282,60],[360,64],[438,70],[536,56]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3.5"/>)}</g>
      </svg>
    </div>
  );
}

function MetricCard({ label, value, unit, foot, icon: Icon, tone, change, down }: {
  label: string; value: string; unit?: string; foot: string; icon: typeof Leaf; tone: string; change?: string; down?: boolean;
}) {
  return (
    <div className="metric-card">
      <div className="metric-head"><span className="metric-label">{label}</span><span className="metric-icon" style={{ background: `${tone}18`, color: tone }}><Icon size={15}/></span></div>
      <div className="metric-value">{value}<span style={{fontSize:11,color:"#96908b",marginLeft:4,fontFamily:"var(--satoshi)",fontWeight:600}}>{unit}</span></div>
      <div className="metric-foot"><span>{foot}</span>{change && <span className="trend-up" style={down ? {color:"#d28c36"} : undefined}>{down ? <ArrowDownRight size={11}/> : <ArrowUpRight size={11}/>} {change}</span>}</div>
    </div>
  );
}

function Overview({ t, onNavigate, onExport, farmFields }: { t: Translations; onNavigate: (view: View) => void; onExport: () => void; farmFields: Field[] }) {
  const totalAcres = farmFields.reduce((total, field) => total + field.acres, 0);
  return (
    <div className="view-enter">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">{t.farmWorkspace} · Growing Season</div>
          <h1>{t.goodMorning} <span aria-hidden="true">🌤️</span></h1>
          <p>{t.welcomeSubtitle}</p>
        </div>
        <div className="welcome-actions">
          <button className="button-secondary" onClick={onExport}><Download size={14}/> {t.exportReport}</button>
          <button className="button-primary" onClick={()=>onNavigate("My Fields")}><Plus size={14}/> {t.addField}</button>
        </div>
      </div>

      <div className="demo-banner">
        <CircleHelp size={14} style={{flex:"none",marginTop:1}}/>
        <span>{t.demoBanner}</span>
      </div>

      <section className="hero-card">
        <FarmIllustration/>
        <div className="hero-content">
          <span className="hero-label"><Sprout size={12}/> {t.tagline}</span>
          <h2>{t.heroHeading}</h2>
          <p>{t.heroStory}</p>
          <div className="hero-foot">
            <span><MapPin size={11}/> <b>{farmFields.length}</b> fields</span>
            <span><Leaf size={11}/> <b>{new Set(farmFields.map(f=>f.crop.split(" · ")[0])).size}</b> crops growing</span>
            <span><Radio size={11}/> <b>Demo</b> Mode</span>
          </div>
        </div>
      </section>

      <section className="metric-grid" aria-label="Farm summary metrics">
        <MetricCard label={t.totalFarmArea} value={totalAcres.toFixed(1)} unit={t.acres} foot={`Across ${farmFields.length} registered plots`} icon={Map} tone="#e69a4c"/>
        <MetricCard label={t.soilMoisture} value="58" unit="%" foot="Farm-wide weighted average" icon={Droplets} tone="#53a9c5" change="4.2%" />
        <MetricCard label={t.cropHealthScore} value="86" unit="/ 100" foot="Vegetative canopy optimal" icon={Leaf} tone="#5ab875" change="2.8%" />
        <MetricCard label={t.needsAttention} value="1" foot="East Meadow · irrigation cycle" icon={AlertTriangle} tone="#e2a443" change="1 field" down />
      </section>

      <div className="section-grid">
        <section className="card card-pad">
          <div className="card-header">
            <div><h2 className="card-title">{t.fieldConditions}</h2><p className="card-subtitle">Micro-climate moisture & soil temperature trends</p></div>
            <div className="chart-legend">
              <span className="legend-item"><i className="legend-dot" style={{background:"#63bd75"}}/>Moisture</span>
              <span className="legend-item"><i className="legend-dot" style={{background:"#f1b859"}}/>Temp</span>
            </div>
          </div>
          <TrendChart/>
        </section>

        <section className="card card-pad">
          <div className="card-header">
            <div><h2 className="card-title">{t.farmMap}</h2><p className="card-subtitle">North Paddy Plot · Live Digital Twin</p></div>
            <button className="link-button" onClick={()=>onNavigate("My Fields")}>{t.exploreMap} <ArrowRight size={12}/></button>
          </div>
          <MiniMap/>
          <div className="map-legend">
            <span><i style={{background:"#68b77a"}}/>Rover Live</span>
            <span><i style={{background:"#e87454"}}/>Soil Sampling Point</span>
            <span><i style={{background:"#e8c654"}}/>Nutrient Zone</span>
          </div>
          <p className="map-caption"><LocateFixed size={12}/> 10.7867° N, 76.6548° E <span>·</span> Verified GPS perimeter</p>
        </section>
      </div>

      <div className="bottom-grid">
        <section className="card card-pad">
          <div className="card-header">
            <div><h2 className="card-title">{t.yourFields}</h2><p className="card-subtitle">Field-by-field agronomic telemetry</p></div>
            <button className="link-button" onClick={()=>onNavigate("My Fields")}>{t.allFields} <ArrowRight size={12}/></button>
          </div>
          <div className="field-list">
            {farmFields.map((field,i)=>(
              <button key={field.name} className="field-row" onClick={()=>onNavigate("My Fields")} style={{width:"100%",textAlign:"left",background:"white",cursor:"pointer"}}>
                <div className="field-main">
                  <span className="field-thumb" style={{background:field.bg || (i===1?"#fff5df":"#edf7ed"),color:field.color || (i===1?"#bd8a2d":"#51a567")}}>
                    <Sprout size={16}/>
                  </span>
                  <span><strong suppressHydrationWarning>{field.name}</strong><small suppressHydrationWarning>{field.crop} · {field.acres} {t.acres}</small></span>
                </div>
                <span className="field-status">
                  <span className={`status-pill${i===1?" warn":""}`}>
                    <span style={{width:5,height:5,borderRadius:"50%",background:"currentColor"}}/>
                    {field.status}
                  </span>
                  <small>{field.moisture}% moisture</small>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="card card-pad">
          <div className="card-header">
            <div><h2 className="card-title">{t.farmAdvice}</h2><p className="card-subtitle">Tailored ML recommendations</p></div>
            <span className="metric-icon" style={{background:"#fff6dd",color:"#c29424"}}><Zap size={14}/></span>
          </div>
          <div className="rec-list">
            <div className="rec-item">
              <span className="rec-icon" style={{background:"#fff0e8",color:"#d8874b"}}><FlaskConical size={14}/></span>
              <div>
                <strong>{t.topUpNitrogen} in East Meadow</strong>
                <p>Model suggests 18 kg/acre nitrogen top-up to support healthy vegetative tillering.</p>
              </div>
            </div>
            <div className="rec-item">
              <span className="rec-icon" style={{background:"#e9f4fb",color:"#5598b9"}}><Droplets size={14}/></span>
              <div>
                <strong>{t.giveWater} in East Meadow</strong>
                <p>Moisture is 32%, below the 40% optimal threshold. 45-minute drip cycle advised.</p>
              </div>
            </div>
          </div>
          <div className="irrigation-row">
            <div className="moisture-wrap">
              <div className="moisture-meter"><b>68%</b></div>
              <div className="moisture-copy">
                <strong>North Paddy Plot Moisture</strong>
                <small>{t.moistureHealthy}</small>
              </div>
            </div>
            <span className="irrigation-ok"><Check size={10} style={{verticalAlign:"middle",marginRight:3}}/>Looking good</span>
          </div>
        </section>
      </div>
    </div>
  );
}

function ReportsView({ t, onNotify, onExport, farmFields }: { t: Translations; onNotify: (msg: string) => void; onExport: () => void; farmFields: Field[] }) {
  const [period, setPeriod] = useState("Last 7 days");
  return (
    <div className="view-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">HISTORICAL AGRONOMIC INTELLIGENCE</div>
          <h1>{t.reportsTitle}</h1>
          <p>{t.reportsSubtitle}</p>
        </div>
        <button className="button-primary" onClick={onExport}><Download size={14}/> {t.downloadWeekly}</button>
      </div>

      <div className="demo-banner">
        <CircleHelp size={14} style={{flex:"none",marginTop:1}}/>
        <span><strong>Sample Analytics Report</strong> — Export includes field-wise soil telemetry, fertilizer requirement decisions, and rover GPS observations tagged with DEMO DATA disclaimers.</span>
      </div>

      <section className="card card-pad" style={{marginBottom:15}}>
        <div className="card-header">
          <div><h2 className="card-title">{t.farmPerformance}</h2><p className="card-subtitle">Multi-field moisture and soil temperature curves</p></div>
          <select className="form-control" value={period} onChange={e=>setPeriod(e.target.value)} style={{width:"auto",padding:"7px 9px"}}>
            <option>Last 7 days</option>
            <option>Last 30 days</option>
            <option>This season</option>
          </select>
        </div>
        <TrendChart/>
        <div className="chart-legend" style={{justifyContent:"center",marginTop:4}}>
          <span className="legend-item"><i className="legend-dot" style={{background:"#63bd75"}}/>Soil Moisture</span>
          <span className="legend-item"><i className="legend-dot" style={{background:"#f1b859"}}/>Temperature</span>
        </div>
      </section>

      <section className="card card-pad" style={{marginBottom:15}}>
        <div className="card-header">
          <div><h2 className="card-title">{t.fieldComparison}</h2><p className="card-subtitle">Micro-zone comparative soil balance</p></div>
          <button className="link-button" onClick={()=>onNotify("Comparison CSV ready.")}>Export Comparison <ArrowRight size={12}/></button>
        </div>
        <div className="table-wrap">
          <table className="data-table" style={{minWidth:500}}>
            <thead>
              <tr>
                <th>Field</th><th>Crop</th><th>Moisture</th><th>Health Score</th><th>Nitrogen</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {farmFields.map((f, i)=>(
                <tr key={f.name}>
                  <td><b>{f.name}</b></td>
                  <td>{f.crop.split(" · ")[0]}</td>
                  <td>{f.moisture}%</td>
                  <td><span className={f.status==="Healthy"?"trend-up":""} style={f.status==="Healthy"?undefined:{color:"#c88b34"}}>{i===1?"74":"89"} / 100</span></td>
                  <td>{i===1?"28":"42"} ppm</td>
                  <td><span className={`status-pill${f.status==="Healthy"?"":" warn"}`}>{f.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function FieldRegistrationModal({
  t,
  onClose,
  onSave,
}: {
  t: Translations;
  onClose: () => void;
  onSave: (field: Field) => void;
}) {
  const [name, setName] = useState("");
  const [crop, setCrop] = useState("");
  const [acres, setAcres] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const area = Number(acres);
    if (!name.trim() || !crop.trim() || !Number.isFinite(area) || area <= 0) {
      setError("Please provide a field name, crop, and growing area greater than zero.");
      return;
    }

    // Try posting to backend API
    try {
      await fetch("/api/fields", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          crop: `${crop.trim()} · Newly Registered`,
          areaAcres: area,
        }),
      });
    } catch {
      // Fallback local save
    }

    onSave({
      name: name.trim(),
      crop: `${crop.trim()} · Newly Registered`,
      acres: area,
      status: "Healthy",
      moisture: 55,
      color: "#51a567",
      bg: "#edf7ed",
    });
  };

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form className="modal" onSubmit={save} aria-labelledby="reg-title">
        <h2 id="reg-title">{t.registerField}</h2>
        <p>Register a plot with KRISHIDRISHTI to activate GPS tracking, soil sensors, and micro-zone recommendations.</p>

        <label className="form-label" htmlFor="f-name">{t.fieldName}</label>
        <input
          id="f-name"
          className="form-control"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. South Terrace"
          maxLength={60}
          required
        />

        <label className="form-label" htmlFor="f-crop">{t.crop}</label>
        <input
          id="f-crop"
          className="form-control"
          value={crop}
          onChange={(e) => setCrop(e.target.value)}
          placeholder="e.g. Cotton, Groundnut, Tomatoes"
          maxLength={40}
          required
        />

        <label className="form-label" htmlFor="f-area">{t.growingArea}</label>
        <input
          id="f-area"
          type="number"
          step="0.1"
          min="0.1"
          max="100000"
          className="form-control"
          value={acres}
          onChange={(e) => setAcres(e.target.value)}
          placeholder="e.g. 3.5"
          required
        />

        {error && <p role="alert" style={{ color: "#c64f47", margin: "10px 0 0", fontSize: 10 }}>{error}</p>}

        <div className="modal-actions">
          <button type="button" className="button-secondary" onClick={onClose}>{t.cancel}</button>
          <button className="button-primary" type="submit">{t.saveField}</button>
        </div>
      </form>
    </div>
  );
}

export default function Dashboard() {
  const [locale, setLocale] = useState<Locale>("en");
  const t = translations[locale];

  const [view, setView] = useState<View>("Overview");
  const [farmFields, setFarmFields] = useState<Field[]>(() => {
    if (typeof window === "undefined") return initialFields;
    try {
      const saved = localStorage.getItem("kd-fields");
      return saved ? JSON.parse(saved) : initialFields;
    } catch {
      return initialFields;
    }
  });

  const [toast, setToast] = useState("");
  const [noticeOpen, setNoticeOpen] = useState(false);
  const [selectedFarm, setSelectedFarm] = useState("Meadowbrook Farm");
  const [farmMenu, setFarmMenu] = useState(false);
  const [registerModal, setRegisterModal] = useState(false);
  const [connectionState, setConnectionState] = useState("DEMO_MODE");

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("kd-fields", JSON.stringify(farmFields));
    } catch {
      // ignore
    }
  }, [farmFields]);

  // Toast auto-clear
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(""), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  // Check integration status
  useEffect(() => {
    fetch("/api/integration/status")
      .then((res) => res.json())
      .then((json) => {
        if (json.success) setConnectionState(json.state || "DEMO_MODE");
      })
      .catch(() => {});
  }, []);

  const addField = (field: Field) => {
    if (farmFields.some((f) => f.name.toLowerCase() === field.name.toLowerCase())) {
      setToast("A field with that name already exists.");
      return;
    }
    setFarmFields((prev) => [...prev, field]);
    setToast(`${field.name} added to your digital twin.`);
  };

  const handleExport = () => {
    const report = [
      "KRISHIDRISHTI - Farm Digital Twin Snapshot (DEMO DATA)",
      `Generated: ${new Date().toISOString()}`,
      "",
      "Field Name, Crop, Area (Acres), Soil Moisture, Status",
      ...farmFields.map((f) => `${f.name}, ${f.crop}, ${f.acres}, ${f.moisture}%, ${f.status}`),
      "",
      "DISCLAIMER: Data generated for simulation and interface integration testing.",
      "No physical sensor readings or motor execution verified until Raspberry Pi hardware adapter connected.",
    ].join("\n");

    const blob = new Blob([report], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `krishidrishti-report-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setToast("Report downloaded successfully.");
  };

  const navItems: { name: View; label: string; icon: typeof Home }[] = [
    { name: "Overview", label: t.navOverview, icon: Home },
    { name: "My Fields", label: t.navFields, icon: Map },
    { name: "Rover", label: t.navRover, icon: Tractor },
    { name: "Crop Health", label: t.navCropHealth, icon: ScanLine },
    { name: "Reports", label: t.navReports, icon: FileText },
    { name: "Settings", label: t.navSettings, icon: Settings2 },
  ];

  return (
    <main className="app-shell">
      {/* Sidebar */}
      <aside className="sidebar">
        <Brand />

        {/* Farm Switcher */}
        <button className="farm-switcher" onClick={() => setFarmMenu(!farmMenu)} aria-expanded={farmMenu}>
          <span className="farm-icon"><Sprout size={15} /></span>
          <span style={{ minWidth: 0, flex: 1 }}>
            <strong>{selectedFarm}</strong>
            <small>California, United States</small>
          </span>
          <ChevronDown size={13} color="#99918b" />
        </button>

        {farmMenu && (
          <div style={{ margin: "-20px 3px 17px", padding: 7, borderRadius: 12, background: "#fff", border: "1px solid #eee8e2" }}>
            {["Meadowbrook Farm", "Highland Orchard", "+ Register New Farm"].map((name) => (
              <button
                key={name}
                onClick={() => {
                  setFarmMenu(false);
                  if (name.startsWith("+")) {
                    setToast("Multiple farm registration available.");
                  } else {
                    setSelectedFarm(name);
                    setToast(`Switched workspace to ${name}`);
                  }
                }}
                style={{ width: "100%", border: 0, background: "transparent", textAlign: "left", padding: 9, borderRadius: 8, fontSize: 10, color: "#625d58", cursor: "pointer" }}
              >
                {name}
              </button>
            ))}
          </div>
        )}

        <div className="nav-caption">{t.farmWorkspace}</div>
        <nav className="nav-list" aria-label="Main navigation">
          {navItems.map(({ name, label, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item${view === name ? " active" : ""}`}
              onClick={() => setView(name)}
            >
              <Icon size={16} strokeWidth={1.9} />
              {label}
              {name === "Crop Health" && <span className="nav-count">1</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="nav-caption" style={{ marginTop: 20 }}>CONNECTION STATE</div>
          <div className="connection-card">
            <div className="connection-top">
              <span style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <span
                  className="online-dot"
                  style={{
                    background: connectionState === "CONNECTED" ? "#51a567" : "#d3a33c",
                    boxShadow: connectionState === "CONNECTED" ? "0 0 0 3px #e8f7eb" : "0 0 0 3px #fff5df",
                  }}
                />
                Hardware Bridge
              </span>
              <span style={{ color: connectionState === "CONNECTED" ? "#469657" : "#ae7b1b", fontSize: 9 }}>
                {connectionState === "CONNECTED" ? t.connected : t.demoBadge}
              </span>
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 9, color: "#8a837d" }}>
              {connectionState === "CONNECTED" ? "Live telemetry receiving over LAN" : "Displaying illustrative demo readings"}
            </p>
          </div>

          <button className="nav-item" onClick={() => setView("Settings")}>
            <Settings2 size={16} /> {t.navSettings}
          </button>

          <button className="profile-button" onClick={() => setToast("Farmer profile settings ready.")}>
            <span className="avatar">RK</span>
            <span style={{ flex: 1 }}>
              <strong>Rohan Kumar</strong>
              <small>Farm Owner · Lead Agronomist</small>
            </span>
            <MoreHorizontal size={16} color="#928a84" />
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <section className="main-area">
        <header className="topbar">
          <span className="breadcrumb">
            Farm Workspace <ChevronRight size={12} style={{ verticalAlign: "middle", margin: "0 5px" }} />
            <strong>{view}</strong>
          </span>

          <Brand compact />

          <div className="top-actions">
            {/* Language Switcher */}
            <div className="lang-picker">
              <Globe size={12} style={{ color: "#928983", marginLeft: 4, marginRight: 2 }} />
              <button
                className={`lang-btn${locale === "en" ? " active" : ""}`}
                onClick={() => setLocale("en")}
                title="English"
              >
                EN
              </button>
              <button
                className={`lang-btn${locale === "ml" ? " active" : ""}`}
                onClick={() => setLocale("ml")}
                title="മലയാളം (Malayalam)"
              >
                മലയാളം
              </button>
              <button
                className={`lang-btn${locale === "hi" ? " active" : ""}`}
                onClick={() => setLocale("hi")}
                title="हिन्दी (Hindi)"
              >
                हिन्दी
              </button>
            </div>

            <span className="date-pill">
              <CalendarDays size={13} /> Mon, 24 Jun
            </span>

            <IconButton label="Help" onClick={() => setToast("KRISHIDRISHTI Onboarding & API docs available in docs/")}>
              <CircleHelp size={16} />
            </IconButton>

            <span style={{ position: "relative" }}>
              <IconButton label="Notifications" onClick={() => setNoticeOpen(!noticeOpen)}>
                <Bell size={16} />
                <span className="notification-dot" />
              </IconButton>
              {noticeOpen && (
                <div
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 44,
                    width: 270,
                    padding: 14,
                    background: "#fff",
                    border: "1px solid #eee9e3",
                    borderRadius: 14,
                    boxShadow: "0 10px 30px #352a1b18",
                    zIndex: 25,
                  }}
                >
                  <strong style={{ fontFamily: "var(--satoshi)", fontSize: 11 }}>Farm Notifications (Demo)</strong>
                  <p style={{ margin: "6px 0 0", fontSize: 9, color: "#8e8781", lineHeight: 1.5 }}>
                    East Meadow soil moisture is 32% (below 40% threshold). Nitrogen top-up recommended.
                  </p>
                </div>
              )}
            </span>
          </div>
        </header>

        {/* View Routing */}
        <div className="content">
          {view === "Overview" && (
            <Overview t={t} onNavigate={setView} onExport={handleExport} farmFields={farmFields} />
          )}

          {view === "My Fields" && (
            <FieldsAndSoilView
              t={t}
              onNotify={setToast}
              farmFields={farmFields}
              onAddField={addField}
              onOpenRegisterModal={() => setRegisterModal(true)}
            />
          )}

          {view === "Rover" && (
            <RoverControlView t={t} onNotify={setToast} farmFields={farmFields} />
          )}

          {view === "Crop Health" && (
            <CropHealthView t={t} onNotify={setToast} farmFields={farmFields} />
          )}

          {view === "Reports" && (
            <ReportsView t={t} onNotify={setToast} onExport={handleExport} farmFields={farmFields} />
          )}

          {view === "Settings" && (
            <IntegrationSettings t={t} onNotify={setToast} />
          )}
        </div>
      </section>

      {/* Mobile Navigation */}
      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map(({ name, label, icon: Icon }) => (
          <button
            key={name}
            className={view === name ? "active" : ""}
            onClick={() => setView(name)}
          >
            <Icon size={18} strokeWidth={1.9} />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {/* Field Registration Modal */}
      {registerModal && (
        <FieldRegistrationModal
          t={t}
          onClose={() => setRegisterModal(false)}
          onSave={(f) => {
            addField(f);
            setRegisterModal(false);
          }}
        />
      )}

      {/* Toast */}
      {toast && (
        <div className="toast" role="status">
          <Check size={15} />
          {toast}
        </div>
      )}
    </main>
  );
}
