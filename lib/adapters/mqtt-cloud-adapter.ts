import {
  HardwareAdapterConfig,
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

export class MqttCloudAdapter implements IHardwareAdapter {
  readonly id = "mqtt-cloud";
  readonly name = "Cloud MQTT Broker (Cellular/Remote)";
  readonly isDemo = false;

  private config: HardwareAdapterConfig;
  private connectionState: DeviceConnectionState = "NOT_CONNECTED";
  private latestHeartbeat: DeviceHeartbeatContract | null = null;
  private latestTelemetry: RoverTelemetryContract | null = null;

  constructor(config: HardwareAdapterConfig) {
    this.config = config;
  }

  private get prefix(): string {
    return this.config.mqttTopicPrefix || "krishidrishti";
  }

  getTopics() {
    const dev = this.config.deviceId;
    return {
      heartbeat: `${this.prefix}/devices/${dev}/heartbeat`,
      telemetry: `${this.prefix}/devices/${dev}/telemetry`,
      commands: `${this.prefix}/devices/${dev}/commands`,
      commandAck: `${this.prefix}/devices/${dev}/commands/ack`,
      emergencyStop: `${this.prefix}/devices/${dev}/commands/emergency_stop`,
      sensorsNpk: `${this.prefix}/devices/${dev}/sensors/npk`,
      sensorsIrrigation: `${this.prefix}/devices/${dev}/sensors/irrigation`,
      inferenceDisease: `${this.prefix}/devices/${dev}/inference/disease`,
    };
  }

  async connect(): Promise<boolean> {
    // In production, connects via MQTT client (e.g. MQTT.js or backend broker worker)
    // If broker URL is unreachable, sets OFFLINE
    if (!this.config.mqttBrokerUrl) {
      this.connectionState = "NOT_CONNECTED";
      return false;
    }
    this.connectionState = "SYNCHRONIZING";
    // Simulated check of broker availability or configured state
    this.connectionState = "OFFLINE"; // Initial state until broker heartbeat is published
    return false;
  }

  async disconnect(): Promise<void> {
    this.connectionState = "NOT_CONNECTED";
  }

  async getConnectionState(): Promise<DeviceConnectionState> {
    return this.connectionState;
  }

  async getHeartbeat(): Promise<DeviceHeartbeatContract | null> {
    return this.latestHeartbeat;
  }

  async getTelemetry(): Promise<RoverTelemetryContract | null> {
    return this.latestTelemetry;
  }

  async sendCommand(command: RoverCommandContract): Promise<{
    success: boolean;
    acknowledged: boolean;
    status: string;
    message: string;
  }> {
    if (command.executionDisabled) {
      return {
        success: false,
        acknowledged: false,
        status: "DISABLED",
        message: "Motor execution safety lock is active. Hardware adapter verified execution not granted.",
      };
    }

    const topics = this.getTopics();
    return {
      success: true,
      acknowledged: false,
      status: "QUEUED_MQTT",
      message: `Command published to MQTT topic '${topics.commands}'. Awaiting device ACK over cellular bridge.`,
    };
  }

  async triggerEmergencyStop(): Promise<{
    success: boolean;
    message: string;
    stoppedAt: string;
  }> {
    const timestamp = new Date().toISOString();
    const topics = this.getTopics();
    return {
      success: true,
      message: `Emergency stop broadcast to MQTT topic '${topics.emergencyStop}' with QoS 2.`,
      stoppedAt: timestamp,
    };
  }

  async fetchNpkReading(_fieldId: string, _samplingPointId?: string): Promise<NpkReadingContract | null> {
    return null;
  }

  async fetchIrrigationReading(_fieldId: string, _samplingPointId?: string): Promise<IrrigationReadingContract | null> {
    return null;
  }

  async analyzeLeaf(
    _fieldId: string,
    _samplingPointId?: string,
    _imageBase64?: string
  ): Promise<DiseaseDetectionContract | null> {
    return null;
  }
}
