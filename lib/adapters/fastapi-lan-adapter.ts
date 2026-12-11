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

export class FastApiLanAdapter implements IHardwareAdapter {
  readonly id = "fastapi-lan";
  readonly name = "Raspberry Pi Local LAN (FastAPI)";
  readonly isDemo = false;

  private config: HardwareAdapterConfig;
  private connectionState: DeviceConnectionState = "NOT_CONNECTED";
  private lastHeartbeat: DeviceHeartbeatContract | null = null;

  constructor(config: HardwareAdapterConfig) {
    this.config = config;
  }

  private get baseUrl(): string {
    return (this.config.lanBaseUrl || "http://192.168.1.100:8000").replace(/\/$/, "");
  }

  private get headers(): Record<string, string> {
    const h: Record<string, string> = {
      "Content-Type": "application/json",
      "X-Device-Id": this.config.deviceId,
    };
    if (this.config.apiKey) {
      h["Authorization"] = `Bearer ${this.config.apiKey}`;
    }
    return h;
  }

  async connect(): Promise<boolean> {
    try {
      this.connectionState = "SYNCHRONIZING";
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeoutMs || 3000);

      const res = await fetch(`${this.baseUrl}/api/v1/heartbeat`, {
        method: "GET",
        headers: this.headers,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        this.connectionState = "CONNECTED";
        this.lastHeartbeat = data;
        return true;
      } else {
        this.connectionState = "ERROR";
        return false;
      }
    } catch {
      this.connectionState = "OFFLINE";
      return false;
    }
  }

  async disconnect(): Promise<void> {
    this.connectionState = "NOT_CONNECTED";
  }

  async getConnectionState(): Promise<DeviceConnectionState> {
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 2000);
      const res = await fetch(`${this.baseUrl}/api/v1/heartbeat`, {
        headers: this.headers,
        signal: controller.signal,
      });
      clearTimeout(timeout);
      if (res.ok) {
        this.connectionState = "CONNECTED";
        return "CONNECTED";
      }
      this.connectionState = "OFFLINE";
      return "OFFLINE";
    } catch {
      this.connectionState = "OFFLINE";
      return "OFFLINE";
    }
  }

  async getHeartbeat(): Promise<DeviceHeartbeatContract | null> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/heartbeat`, {
        headers: this.headers,
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async getTelemetry(): Promise<RoverTelemetryContract | null> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/rover/telemetry`, {
        headers: this.headers,
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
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

    try {
      const res = await fetch(`${this.baseUrl}/api/v1/rover/command`, {
        method: "POST",
        headers: this.headers,
        body: JSON.stringify(command),
      });

      if (!res.ok) {
        const errText = await res.text();
        return {
          success: false,
          acknowledged: false,
          status: "FAILED",
          message: `Rover rejected command: ${errText}`,
        };
      }

      const result = await res.json();
      return {
        success: true,
        acknowledged: true,
        status: result.status || "ACKNOWLEDGED",
        message: result.message || "Command successfully received by rover.",
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        acknowledged: false,
        status: "ERROR",
        message: `Failed to reach rover at ${this.baseUrl}: ${msg}`,
      };
    }
  }

  async triggerEmergencyStop(): Promise<{
    success: boolean;
    message: string;
    stoppedAt: string;
  }> {
    const timestamp = new Date().toISOString();
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/rover/emergency-stop`, {
        method: "POST",
        headers: this.headers,
        body: JSON.stringify({ timestamp, reason: "Manual operator E-Stop requested" }),
      });
      if (res.ok) {
        return {
          success: true,
          message: "Emergency stop signal acknowledged by Raspberry Pi hardware layer.",
          stoppedAt: timestamp,
        };
      }
    } catch {
      // Fall through
    }

    return {
      success: false,
      message: "Emergency stop request sent, but device could not be reached over LAN.",
      stoppedAt: timestamp,
    };
  }

  async fetchNpkReading(fieldId: string, samplingPointId?: string): Promise<NpkReadingContract | null> {
    try {
      const url = new URL(`${this.baseUrl}/api/v1/sensors/npk`);
      url.searchParams.set("field_id", fieldId);
      if (samplingPointId) url.searchParams.set("sampling_point_id", samplingPointId);

      const res = await fetch(url.toString(), { headers: this.headers });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async fetchIrrigationReading(fieldId: string, samplingPointId?: string): Promise<IrrigationReadingContract | null> {
    try {
      const url = new URL(`${this.baseUrl}/api/v1/sensors/irrigation`);
      url.searchParams.set("field_id", fieldId);
      if (samplingPointId) url.searchParams.set("sampling_point_id", samplingPointId);

      const res = await fetch(url.toString(), { headers: this.headers });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }

  async analyzeLeaf(
    fieldId: string,
    samplingPointId?: string,
    imageBase64?: string
  ): Promise<DiseaseDetectionContract | null> {
    try {
      const res = await fetch(`${this.baseUrl}/api/v1/inference/leaf-disease`, {
        method: "POST",
        headers: this.headers,
        body: JSON.stringify({
          fieldId,
          samplingPointId,
          imageBase64,
          timestamp: new Date().toISOString(),
        }),
      });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    }
  }
}
