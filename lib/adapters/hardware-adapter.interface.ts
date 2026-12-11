import {
  DeviceConnectionState,
  DeviceHeartbeatContract,
  RoverTelemetryContract,
  RoverCommandContract,
  NpkReadingContract,
  IrrigationReadingContract,
  DiseaseDetectionContract,
} from "../types/contracts";

export interface HardwareAdapterConfig {
  deviceId: string;
  lanBaseUrl?: string; // e.g. http://192.168.1.100:8000
  apiKey?: string;
  mqttBrokerUrl?: string; // e.g. mqtt://broker.krishidrishti.internal
  mqttPort?: number;
  mqttUsername?: string;
  mqttPassword?: string;
  mqttTopicPrefix?: string;
  timeoutMs?: number;
}

export interface IHardwareAdapter {
  readonly id: string;
  readonly name: string;
  readonly isDemo: boolean;

  connect(): Promise<boolean>;
  disconnect(): Promise<void>;
  getConnectionState(): Promise<DeviceConnectionState>;
  getHeartbeat(): Promise<DeviceHeartbeatContract | null>;
  getTelemetry(): Promise<RoverTelemetryContract | null>;
  sendCommand(command: RoverCommandContract): Promise<{
    success: boolean;
    acknowledged: boolean;
    status: string;
    message: string;
  }>;
  triggerEmergencyStop(): Promise<{
    success: boolean;
    message: string;
    stoppedAt: string;
  }>;
  fetchNpkReading(fieldId: string, samplingPointId?: string): Promise<NpkReadingContract | null>;
  fetchIrrigationReading(fieldId: string, samplingPointId?: string): Promise<IrrigationReadingContract | null>;
  analyzeLeaf(
    fieldId: string,
    samplingPointId?: string,
    imageBufferOrBase64?: string
  ): Promise<DiseaseDetectionContract | null>;
}
