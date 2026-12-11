# KRISHIDRISHTI Database Schema

The database layer is managed via **Prisma ORM** with SQLite (`dev.db`) for local edge/cloud deployments and ready migration to PostgreSQL.

---

## Entity Relationship Overview

```text
Farm (1) ───< Field (N) ───< SamplingPoint (N)
  │              │                    │
  │              ├───< NpkReading ────┘
  │              ├───< IrrigationReading ──┘
  │              ├───< DiseaseDetection ───┘
  │              └───< RoverMission (N)
  │                         │
  │                         └───< RoverCommand (N)
  │
  ├───< Device (N)
  └───< Alert (N)
```

---

## Tables

### 1. `Farm`
Stores multi-farm registrations.
- `id`: String (UUID PK)
- `name`: String
- `location`: String?
- `country`: String?
- `state`: String?
- `latitude`: Float?
- `longitude`: Float?
- `timezone`: String (default: "UTC")

### 2. `Field`
Represents an agricultural zone or plot.
- `id`: String (UUID PK)
- `farmId`: String (FK -> Farm)
- `name`: String
- `crop`: String?
- `growthStage`: String?
- `areaAcres`: Float
- `soilType`: String?
- `irrigationType`: String?
- `boundaryGeoJSON`: String? (GeoJSON Polygon string)
- `status`: String ("healthy" | "needs_attention" | "critical")

### 3. `SamplingPoint`
GPS-referenced micro-locations within a field for precision soil and crop health monitoring.
- `id`: String (UUID PK)
- `fieldId`: String (FK -> Field)
- `label`: String (e.g., "SP-01 North Ridge")
- `latitude`: Float
- `longitude`: Float
- `description`: String?

### 4. `NpkReading`
Stores raw sensor values separately from ML predictions.
- `id`: String (UUID PK)
- `fieldId`: String (FK -> Field)
- `samplingPointId`: String? (FK -> SamplingPoint)
- `deviceId`: String?
- `source`: String ("sensor" | "manual" | "demo")
- **Raw Measurements:** `nitrogen`, `phosphorus`, `potassium`, `ph`, `organicMatter`, `soilMoisture`, `soilTemperature`
- **ML Predictions:** `predictedNitrogen`, `predictedPhosphorus`, `predictedPotassium`, `fertilizerNeeded`, `fertilizerType`, `fertilizerAmountKg`, `predictionConfidence`, `predictionModelVersion`
- `isDemo`: Boolean

### 5. `IrrigationReading`
- `id`: String (UUID PK)
- `fieldId`: String (FK -> Field)
- `samplingPointId`: String? (FK -> SamplingPoint)
- `deviceId`: String?
- **Raw Measurements:** `soilMoisture`, `temperature`, `humidity`
- **Predictions & Recommendations:** `irrigationNeeded`, `predictedIrrigationNeeded`, `predictedOptimalMoisture`, `predictionConfidence`, `recommendation`
- `isDemo`: Boolean

### 6. `DiseaseDetection`
- `id`: String (UUID PK)
- `fieldId`: String (FK -> Field)
- `samplingPointId`: String?
- `deviceId`: String?
- `imagePath`: String?
- `imageMetadata`: String? (JSON)
- `diseaseName`: String?
- `diseaseClass`: String?
- `confidence`: Float?
- `severity`: String? ("healthy" | "low" | "moderate" | "high" | "critical")
- `affectedArea`: Float?
- `treatmentRecommendation`: String?
- `isDemo`: Boolean

### 7. `Device`
Tracks physical or simulated hardware companions (Raspberry Pi rovers, sensors).
- `id`: String (UUID PK)
- `farmId`: String (FK -> Farm)
- `deviceExternalId`: String (Unique)
- `name`: String
- `type`: String ("rover" | "sensor_station" | "camera")
- `connectionMode`: String ("lan" | "cloud" | "hybrid")
- `status`: String ("online" | "offline" | "error" | "demo")
- `batteryLevel`: Float?
- `lastHeartbeat`: DateTime?

### 8. `RoverMission` & `RoverCommand`
Audit trail of autonomous patrols and manual navigation instructions with geofencing validation and expiry timestamps.

### 9. `Alert`
System and agronomic alerts categorized by severity (`info`, `warning`, `critical`).

### 10. `IntegrationConfig`
Stores dynamically configurable IP addresses, ports, MQTT broker parameters, and security tokens.
