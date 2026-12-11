import {
  IHardwareAdapter,
} from "./hardware-adapter.interface";
import {
  DeviceConnectionState,
  DeviceHeartbeatContract,
  RoverTelemetryContract,
  RoverCommandContract,
  NpkReadingContract,
  IrrigationReadingContract,
  DiseaseDetectionContract,
} from "../types/contracts";

export class MockDemoAdapter implements IHardwareAdapter {
  readonly id = "mock-demo";
  readonly name = "Simulated Demo Provider (Offline Demonstration)";
  readonly isDemo = true;

  private isRunning = false;
  private isPaused = false;
  private battery = 82;

  async connect(): Promise<boolean> {
    return true;
  }

  async disconnect(): Promise<void> {
    this.isRunning = false;
  }

  async getConnectionState(): Promise<DeviceConnectionState> {
    return "DEMO_MODE";
  }

  async getHeartbeat(): Promise<DeviceHeartbeatContract> {
    return {
      version: "1.0",
      deviceId: "demo-rover-sim-01",
      timestamp: new Date().toISOString(),
      uptimeSeconds: 7200,
      batteryPercentage: this.battery,
      batteryVoltage: 12.4,
      wifiRssi: -62,
      cpuTemperatureCelsius: 44.5,
      status: this.isRunning ? (this.isPaused ? "idle" : "patrolling") : "idle",
      currentCoordinates: {
        latitude: 37.7749,
        longitude: -122.4194,
        altitudeMeters: 40.0,
        accuracyMeters: 1.5,
      },
      activeMissionId: this.isRunning ? "demo-mission-sim" : null,
      activeErrors: [],
      isDemo: true,
    };
  }

  async getTelemetry(): Promise<RoverTelemetryContract> {
    return {
      version: "1.0",
      deviceId: "demo-rover-sim-01",
      timestamp: new Date().toISOString(),
      fieldId: "field-north-orchard",
      coordinates: {
        latitude: 37.774929,
        longitude: -122.419416,
        headingDegrees: 135.0,
        speedMps: this.isRunning && !this.isPaused ? 0.3 : 0.0,
        accuracyMeters: 1.0,
      },
      motors: {
        leftRpm: this.isRunning && !this.isPaused ? 40 : 0,
        rightRpm: this.isRunning && !this.isPaused ? 40 : 0,
        temperatureCelsius: 34.2,
      },
      safety: {
        obstacleDetected: false,
        obstacleDistanceCm: 250,
        geofenceBreached: false,
        emergencyStopTriggered: false,
      },
      battery: {
        percentage: this.battery,
        voltage: 12.35,
      },
      isDemo: true,
    };
  }

  async sendCommand(command: RoverCommandContract): Promise<{
    success: boolean;
    acknowledged: boolean;
    status: string;
    message: string;
  }> {
    if (command.commandType === "START_MISSION") {
      this.isRunning = true;
      this.isPaused = false;
    } else if (command.commandType === "PAUSE_MISSION") {
      this.isPaused = true;
    } else if (command.commandType === "RESUME_MISSION") {
      this.isPaused = false;
    } else if (command.commandType === "STOP_MISSION") {
      this.isRunning = false;
      this.isPaused = false;
    }

    return {
      success: true,
      acknowledged: true,
      status: "EXECUTED_SIMULATION",
      message: `[DEMO DATA] Simulated ${command.commandType} handled in demo environment. Hardware motor power is physically disabled.`,
    };
  }

  async triggerEmergencyStop(): Promise<{
    success: boolean;
    message: string;
    stoppedAt: string;
  }> {
    this.isRunning = false;
    this.isPaused = false;
    return {
      success: true,
      message: "[DEMO DATA] Simulated emergency stop triggered. All demo patrol routines halted.",
      stoppedAt: new Date().toISOString(),
    };
  }

  async fetchNpkReading(fieldId: string, samplingPointId?: string): Promise<NpkReadingContract> {
    const isEastMeadow = fieldId.toLowerCase().includes("east");
    return {
      version: "1.0",
      readingId: `demo-npk-${Date.now()}`,
      fieldId,
      samplingPointId: samplingPointId || "sp-demo-01",
      deviceId: "demo-rover-sim-01",
      timestamp: new Date().toISOString(),
      coordinates: {
        latitude: 37.7749,
        longitude: -122.4194,
      },
      rawMeasurements: {
        nitrogenPpm: isEastMeadow ? 28 : 42,
        phosphorusPpm: isEastMeadow ? 19 : 28,
        potassiumPpm: isEastMeadow ? 140 : 186,
        ph: isEastMeadow ? 6.1 : 6.4,
        soilMoisturePercent: isEastMeadow ? 32 : 58,
        soilTemperatureCelsius: 22.5,
        organicMatterPercent: 3.2,
      },
      predictions: {
        predictedNitrogenPpm: isEastMeadow ? 27 : 44,
        predictedPhosphorusPpm: isEastMeadow ? 18 : 30,
        predictedPotassiumPpm: isEastMeadow ? 138 : 190,
        fertilizerRequired: isEastMeadow,
        recommendedFertilizerType: isEastMeadow ? "Urea" : "None",
        recommendedAmountKgPerAcre: isEastMeadow ? 18 : 0,
        modelConfidence: 0.88,
        modelVersion: "kd-soil-opt-demo-v1",
        explanation: isEastMeadow
          ? "Demo model indicates Nitrogen is low for Wheat. A 18 kg/acre nitrogen top-up is suggested."
          : "Demo model confirms NPK nutrients are balanced within healthy ranges.",
      },
      isDemo: true,
    };
  }

  async fetchIrrigationReading(fieldId: string, samplingPointId?: string): Promise<IrrigationReadingContract> {
    const isEastMeadow = fieldId.toLowerCase().includes("east");
    return {
      version: "1.0",
      readingId: `demo-irrig-${Date.now()}`,
      fieldId,
      samplingPointId: samplingPointId || "sp-demo-01",
      deviceId: "demo-rover-sim-01",
      timestamp: new Date().toISOString(),
      rawMeasurements: {
        soilMoisturePercent: isEastMeadow ? 32.0 : 68.0,
        ambientTemperatureCelsius: 24.5,
        ambientHumidityPercent: 55.0,
      },
      predictions: {
        irrigationRequired: isEastMeadow,
        optimalMoisturePercent: isEastMeadow ? 50.0 : 65.0,
        estimatedWaterNeededLitersPerAcre: isEastMeadow ? 3200 : 0,
        recommendedCycleMinutes: isEastMeadow ? 45 : 0,
        modelConfidence: 0.92,
        modelVersion: "kd-irrig-demo-v1",
        reasoning: isEastMeadow
          ? "Moisture at 32% is below the 40% comfort threshold for wheat. Short irrigation cycle recommended."
          : "Moisture at 68% is well balanced for flowering tomatoes.",
      },
      isDemo: true,
    };
  }

  async analyzeLeaf(
    fieldId: string,
    samplingPointId?: string,
    _imageBase64?: string
  ): Promise<DiseaseDetectionContract> {
    return {
      version: "1.0",
      detectionId: `demo-leaf-${Date.now()}`,
      fieldId,
      samplingPointId: samplingPointId || "sp-demo-01",
      deviceId: "demo-rover-sim-01",
      timestamp: new Date().toISOString(),
      image: {
        pathOrUrl: "/images/demo-leaf.jpg",
        format: "jpeg",
        source: "demo_library",
      },
      coordinates: {
        latitude: 37.7749,
        longitude: -122.4194,
      },
      analysis: {
        diseaseIdentified: true,
        diseaseName: "Early Blight",
        diseaseScientificName: "Alternaria solani",
        diseaseClass: "fungal",
        confidencePercent: 87.0,
        severity: "moderate",
        affectedAreaEstimatePercent: 12.0,
        symptomsObserved: [
          "Target-like concentric brown spots on lower leaves",
          "Surrounding yellow halo",
        ],
        recommendedTreatment: "Prune affected foliage, avoid wetting leaves during watering, and consult local extension expert before spraying.",
        organicRemedy: "Apply copper soap or biofungicide spray at 7-day intervals.",
        chemicalRemedy: "Mancozeb or chlorothalonil standard preventative application.",
        preventativeMeasures: [
          "Stake plants for airflow",
          "Mulch base to stop soil splash",
        ],
        modelVersion: "kd-leaf-demo-v1",
      },
      isDemo: true,
    };
  }
}
