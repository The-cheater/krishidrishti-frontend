/**
 * KRISHIDRISHTI Data Contracts & Type Definitions
 * Version: 1.0.0
 * 
 * Defines all standard payloads exchanged between Next.js Digital Twin,
 * Raspberry Pi FastAPI, and Cloud MQTT broker.
 */

// ─── Connection & Device Types ───
export type ConnectionMode = "lan" | "esp32" | "cloud" | "hybrid" | "demo";
export type DeviceConnectionState = 
  | "NOT_CONNECTED" 
  | "DEMO_MODE" 
  | "CONNECTED" 
  | "OFFLINE" 
  | "SYNCHRONIZING" 
  | "ERROR";

export interface DeviceRegistrationContract {
  version: "1.0";
  deviceId: string;
  hardwareSerial: string;
  deviceType: "rover" | "sensor_station" | "camera";
  firmwareVersion: string;
  supportedSensors: string[]; // ["npk", "moisture", "gps", "rgb_camera", "dht22"]
  connectionMode: ConnectionMode;
  apiPort?: number;
  lanIp?: string;
  macAddress?: string;
  timestamp: string; // ISO8601
}

export interface DeviceHeartbeatContract {
  version: "1.0";
  deviceId: string;
  timestamp: string;
  uptimeSeconds: number;
  batteryPercentage: number;
  batteryVoltage?: number;
  wifiRssi?: number;
  cpuTemperatureCelsius?: number;
  status: "idle" | "patrolling" | "sampling" | "charging" | "error" | "emergency_stop";
  currentCoordinates?: {
    latitude: number;
    longitude: number;
    altitudeMeters?: number;
    accuracyMeters?: number;
  };
  activeMissionId?: string | null;
  activeErrors?: string[];
  isDemo: boolean;
}

// ─── Rover Telemetry & Navigation ───
export interface RoverTelemetryContract {
  version: "1.0";
  deviceId: string;
  timestamp: string;
  fieldId: string;
  coordinates: {
    latitude: number;
    longitude: number;
    headingDegrees: number;
    speedMps: number;
    accuracyMeters: number;
  };
  motors: {
    leftRpm: number;
    rightRpm: number;
    temperatureCelsius: number;
  };
  safety: {
    obstacleDetected: boolean;
    obstacleDistanceCm?: number;
    geofenceBreached: boolean;
    emergencyStopTriggered: boolean;
  };
  battery: {
    percentage: number;
    voltage: number;
    currentAmperes?: number;
  };
  isDemo: boolean;
}

export interface RoverCommandContract {
  version: "1.0";
  commandId: string;
  deviceId: string;
  missionId?: string;
  commandType: 
    | "START_MISSION" 
    | "PAUSE_MISSION" 
    | "RESUME_MISSION" 
    | "STOP_MISSION" 
    | "EMERGENCY_STOP" 
    | "NAVIGATE_WAYPOINT" 
    | "MANUAL_MOVE" 
    | "SET_SERVO"
    | "PLUNGER_EXTEND"
    | "PLUNGER_RETRACT"
    | "PLUNGER_STOP"
    | "TRIGGER_SAMPLE" 
    | "RETURN_HOME";
  payload?: {
    destination?: { latitude: number; longitude: number; label?: string };
    manualVector?: { forward: number; steer: number }; // -1.0 to 1.0
    servo?: string;
    angle?: number;
    waypoints?: Array<{ latitude: number; longitude: number; order: number; label: string }>;
    geofence?: {
      fieldId: string;
      boundaryCoordinates: Array<[number, number]>;
    };
  };
  issuedAt: string;
  expiresAt: string;
  executionDisabled: boolean; // TRUE until verified physical hardware adapter connects
  status: "PENDING" | "SENT" | "ACKNOWLEDGED" | "EXECUTING" | "COMPLETED" | "FAILED" | "EXPIRED";
}

// ─── NPK Soil Telemetry & Predictions ───
export interface NpkReadingContract {
  version: "1.0";
  readingId: string;
  fieldId: string;
  samplingPointId?: string;
  deviceId?: string;
  timestamp: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  // Measured raw sensor readings
  rawMeasurements: {
    nitrogenPpm: number;
    phosphorusPpm: number;
    potassiumPpm: number;
    ph: number;
    soilMoisturePercent: number;
    soilTemperatureCelsius: number;
    organicMatterPercent?: number;
  };
  // Separate ML predictions
  predictions?: {
    predictedNitrogenPpm?: number;
    predictedPhosphorusPpm?: number;
    predictedPotassiumPpm?: number;
    fertilizerRequired: boolean;
    recommendedFertilizerType?: "Urea" | "DAP" | "MOP" | "NPK 19-19-19" | "Organic Compost" | "None";
    recommendedAmountKgPerAcre?: number;
    modelConfidence?: number;
    modelVersion?: string;
    explanation?: string;
  };
  isDemo: boolean;
}

// ─── Irrigation Assessment & Predictions ───
export interface IrrigationReadingContract {
  version: "1.0";
  readingId: string;
  fieldId: string;
  samplingPointId?: string;
  deviceId?: string;
  timestamp: string;
  rawMeasurements: {
    soilMoisturePercent: number;
    ambientTemperatureCelsius?: number;
    ambientHumidityPercent?: number;
  };
  predictions?: {
    irrigationRequired: boolean;
    optimalMoisturePercent: number;
    estimatedWaterNeededLitersPerAcre?: number;
    recommendedCycleMinutes?: number;
    modelConfidence?: number;
    modelVersion?: string;
    reasoning?: string;
  };
  isDemo: boolean;
}

// ─── Leaf Disease Detection & Metadata ───
export interface DiseaseDetectionContract {
  version: "1.0";
  detectionId: string;
  fieldId: string;
  samplingPointId?: string;
  deviceId?: string;
  timestamp: string;
  image: {
    pathOrUrl: string;
    format: "jpeg" | "png" | "webp";
    widthPx?: number;
    heightPx?: number;
    source: "rover_camera" | "farmer_upload" | "demo_library";
  };
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  analysis: {
    diseaseIdentified: boolean;
    diseaseName: string;
    diseaseScientificName?: string;
    diseaseClass: string;
    confidencePercent: number;
    severity: "healthy" | "low" | "moderate" | "high" | "critical";
    affectedAreaEstimatePercent?: number;
    symptomsObserved: string[];
    recommendedTreatment: string;
    organicRemedy?: string;
    chemicalRemedy?: string;
    preventativeMeasures: string[];
    modelVersion?: string;
  };
  isDemo: boolean;
}

// ─── Alerts & System Notifications ───
export interface AlertContract {
  version: "1.0";
  alertId: string;
  farmId: string;
  fieldId?: string;
  deviceId?: string;
  timestamp: string;
  category: "irrigation" | "disease" | "npk" | "rover" | "connection" | "geofence" | "safety";
  severity: "info" | "warning" | "critical";
  title: string;
  message: string;
  actionRequired?: string;
  isRead: boolean;
  isDemo: boolean;
}
