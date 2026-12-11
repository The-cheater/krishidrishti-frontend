"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, Check, Leaf, MapPin, ShieldAlert } from "lucide-react";
import { Translations } from "@/lib/i18n/translations";

interface Detection {
  id: string;
  fieldId: string;
  field?: { name: string; crop: string };
  samplingPoint?: { label: string };
  diseaseName?: string;
  diseaseClass?: string;
  confidence?: number;
  severity?: string;
  treatmentRecommendation?: string;
  timestamp: string;
  isDemo: boolean;
}

interface Props {
  t: Translations;
  onNotify: (msg: string) => void;
  farmFields: Array<{ id?: string; name: string }>;
}

export default function CropHealthView({ t }: Props) {
  const [history, setHistory] = useState<Detection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    fetch("/api/disease")
      .then((res) => res.json())
      .then((json) => {
        if (isMounted && json.success && Array.isArray(json.data)) {
          setHistory(json.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="view-enter">
      <div className="page-heading">
        <div>
          <div className="eyebrow">{t.navCropHealth}</div>
          <h1>{t.cropHealthTitle}</h1>
          <p>{t.cropRoverSubtitle}</p>
        </div>
      </div>

      {loading ? (
        <section className="card card-pad">
          <p style={{ color: "#757575", margin: 0 }}>{t.syncing}</p>
        </section>
      ) : history.length === 0 ? (
        <section className="card card-pad" style={{ textAlign: "center", padding: "32px 20px" }}>
          <Leaf size={32} color="#6BCB77" style={{ marginBottom: 10 }} />
          <p style={{ color: "#69625d", margin: 0 }}>{t.cropNoDetections}</p>
        </section>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 14,
          }}
        >
          {history.map((item) => {
            const isHealthy =
              item.diseaseClass?.toLowerCase().includes("healthy") ||
              item.severity?.toLowerCase() === "none";
            const confidencePct =
              typeof item.confidence === "number"
                ? Math.round(item.confidence <= 1 ? item.confidence * 100 : item.confidence)
                : null;

            return (
              <section key={item.id} className="card card-pad">
                <div className="card-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h2 className="card-title" style={{ fontSize: 16 }}>
                      {item.diseaseName || item.diseaseClass || "Leaf Check"}
                    </h2>
                    <p className="card-subtitle" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <MapPin size={12} />
                      {item.field?.name || item.fieldId}
                      {item.samplingPoint?.label ? ` · ${item.samplingPoint.label}` : ""}
                    </p>
                  </div>
                  <span className={`status-pill ${isHealthy ? "connected" : "demo"}`}>
                    {isHealthy ? <Check size={11} /> : <AlertTriangle size={11} />}
                    {item.severity || (isHealthy ? "Healthy" : "Check")}
                  </span>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    flexWrap: "wrap",
                    fontSize: 12,
                    color: "#69625d",
                    marginBottom: 10,
                  }}
                >
                  {item.severity && (
                    <span>
                      {t.cropSeverity}: <strong>{item.severity}</strong>
                    </span>
                  )}
                  {confidencePct !== null && (
                    <span>
                      {t.cropConfidence}: <strong>{confidencePct}%</strong>
                    </span>
                  )}
                </div>

                {item.treatmentRecommendation && (
                  <div
                    style={{
                      background: "#faf7f4",
                      borderRadius: 12,
                      padding: 12,
                      fontSize: 12,
                      color: "#35312d",
                      lineHeight: 1.5,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontWeight: 700, marginBottom: 4 }}>
                      <ShieldAlert size={13} color="#d98060" />
                      {t.cropTreatment}
                    </div>
                    {item.treatmentRecommendation}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
