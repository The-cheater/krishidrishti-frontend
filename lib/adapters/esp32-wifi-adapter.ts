import {
  DeviceConnectionState,
  DiseaseDetectionContract,
  DeviceHeartbeatContract,
  IrrigationReadingContract,
  NpkReadingContract,
  RoverCommandContract,
  RoverTelemetryContract,
} from "../types/contracts";
import { HardwareAdapterConfig, IHardwareAdapter } from "./hardware-adapter.interface";

type JsonRecord = Record<string, unknown>;

const isPrivateIpv4 = (hostname: string): boolean => {
  const parts = hostname.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) {
    return false;
  }

  return (
    parts[0] === 10 ||
    (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
    (parts[0] === 192 && parts[1] === 168)
  );
};

const integer = (value: unknown, min: number, max: number): number | null => {
  const number = typeof value === "number" ? value : Number(value);
  return Number.isInteger(number) && number >= min && number <= max ? number : null;
};

export class Esp32WifiAdapter implements IHardwareAdapter {
  readonly id = "esp32-wifi";
  readonly name = "PaddyRover ESP32 (local Wi-Fi)";
  readonly isDemo = false;

  private readonly config: HardwareAdapterConfig;
  private connectionState: DeviceConnectionState = "NOT_CONNECTED";

  constructor(config: HardwareAdapterConfig) {
    this.config = config;
  }

  private get baseUrl(): string {
    const raw = this.config.lanBaseUrl;
    if (!raw) throw new Error("Set the ESP32 IP address in Integration Settings first.");

    let url: URL;
    try {
      url = new URL(raw);
    } catch {
      throw new Error("ESP32 address must be a valid local URL, for example http://192.168.4.1.");
    }

    if (
      url.protocol !== "http:" ||
      url.username ||
      url.password ||
      !isPrivateIpv4(url.hostname) ||
      (url.pathname !== "" && url.pathname !== "/") ||
      url.search ||
      url.hash
    ) {
      throw new Error("Use an http:// private IPv4 address for the rover, such as http://192.168.4.1.");
    }

    return url.origin;
  }

  private async request(path: string, method: "GET" | "POST" = "GET"): Promise<JsonRecord> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.config.timeoutMs || 3000);
    try {
      const response = await fetch(`${this.baseUrl}${path}`, {
        method,
        cache: "no-store",
        redirect: "error",
        signal: controller.signal,
      });
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`Rover returned HTTP ${response.status}${text ? `: ${text}` : ""}`);
      }

      try {
        return JSON.parse(text) as JsonRecord;
      } catch {
        throw new Error("Rover returned an invalid JSON response.");
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  async control(action: string, input: JsonRecord = {}): Promise<JsonRecord> {
    const query = new URLSearchParams();
    let path: string;

    switch (action) {
      case "state":
        path = "/api/state";
        break;
      case "sensors":
        path = "/api/sensors";
        break;
      case "wifi":
        path = "/api/wifi";
        break;
      case "wifi-scan":
        path = `/api/wifi/scan${input.start === true ? "?start=1" : ""}`;
        break;
      case "wifi-scan-results":
        path = "/api/wifi/scan";
        break;
      case "i2c":
        path = "/api/i2c";
        break;
      case "soil-test":
        path = "/api/sensor?id=soil";
        break;
      case "air-test":
        path = "/api/sensor?id=air";
        break;
      case "npk":
        path = "/api/npk?addr=1&baud=4800&count=7&reg=0";
        break;
      case "drive": {
        const command = input.command;
        const speed = integer(input.speed, 0, 255);
        if (!["F", "B", "L", "R", "S"].includes(String(command)) || speed === null) {
          throw new Error("Drive command or speed is invalid.");
        }
        query.set("cmd", String(command));
        query.set("speed", String(speed));
        path = `/api/drive?${query.toString()}`;
        break;
      }
      case "motor": {
        const motor = integer(input.motor, 0, 5);
        const direction = integer(input.direction, 0, 2);
        const speed = integer(input.speed, 0, 255);
        const duration = integer(input.durationMs ?? 1000, 1, 1000);
        if (motor === null || direction === null || speed === null || duration === null) {
          throw new Error("Motor test values are invalid.");
        }
        query.set("m", String(motor));
        query.set("dir", String(direction));
        query.set("spd", String(speed));
        query.set("dur", String(duration));
        path = `/api/motor?${query.toString()}`;
        break;
      }
      case "plunger": {
        const command = input.command;
        const speed = integer(input.speed, 0, 255);
        const duration = command === "S" ? 0 : integer(input.durationMs ?? 1000, 1000, 5000);
        if (!["E", "R", "S"].includes(String(command)) || speed === null || duration === null) {
          throw new Error("Plunger command or speed is invalid.");
        }
        query.set("cmd", String(command));
        query.set("speed", String(speed));
        query.set("dur", String(duration));
        path = `/api/plunger?${query.toString()}`;
        break;
      }
      case "servo": {
        const command = input.command;
        if (command === "home" || command === "halt") {
          query.set("cmd", command);
        } else if (command === "off") {
          query.set("cmd", "off");
          const channel = integer(input.channel, 0, 2);
          if (channel !== null) query.set("ch", String(channel));
        } else {
          const channel = integer(input.channel, 0, 2);
          const angle = integer(input.angle, 0, 180);
          const speed = integer(input.speed ?? 0, 0, 360);
          if (channel === null || angle === null || speed === null) {
            throw new Error("Servo channel, angle, or speed is invalid.");
          }
          query.set("ch", String(channel));
          query.set("angle", String(angle));
          query.set("speed", String(speed));
        }
        path = `/api/servo?${query.toString()}`;
        break;
      }
      case "led": {
        const mask = integer(input.mask, 0, 15);
        if (mask === null) throw new Error("LED mask must be between 0 and 15.");
        path = `/api/led?mask=${mask}`;
        break;
      }
      case "stop":
        path = "/api/stop";
        break;
      case "keepalive":
        path = "/api/keepalive";
        break;
      default:
        throw new Error("This action is not supported by the ESP32 firmware.");
    }

    return this.request(path);
  }

  async connect(): Promise<boolean> {
    try {
      await this.control("state");
      this.connectionState = "CONNECTED";
      return true;
    } catch {
      this.connectionState = "OFFLINE";
      return false;
    }
  }

  async disconnect(): Promise<void> {
    this.connectionState = "NOT_CONNECTED";
  }

  async getConnectionState(): Promise<DeviceConnectionState> {
    await this.connect();
    return this.connectionState;
  }

  async getHeartbeat(): Promise<DeviceHeartbeatContract | null> {
    // This firmware does not report battery level or GPS coordinates.
    return null;
  }

  async getTelemetry(): Promise<RoverTelemetryContract | null> {
    // Raw ESP32 state is shown by the ESP32 control panel, not coerced into a
    // GPS/battery telemetry contract the firmware does not provide.
    return null;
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
        message: "Command is disabled while demo mode is active.",
      };
    }

    try {
      if (command.commandType === "STOP_MISSION" || command.commandType === "EMERGENCY_STOP") {
        await this.control("stop");
        return {
          success: true,
          acknowledged: true,
          status: "STOPPED",
          message: "ESP32 accepted a software stop command. This is not a physical power-cut emergency stop.",
        };
      }

      if (command.commandType === "MANUAL_MOVE" && command.payload?.manualVector) {
        const forward = Math.max(-1, Math.min(1, command.payload.manualVector.forward));
        const steer = Math.max(-1, Math.min(1, command.payload.manualVector.steer));
        const left = forward - steer;
        const right = forward + steer;
        const scale = Math.max(1, Math.abs(left), Math.abs(right));
        const l = Math.round((left / scale) * 200);
        const r = Math.round((right / scale) * 200);
        await this.request(`/api/tank?l=${l}&r=${r}`);
        return {
          success: true,
          acknowledged: true,
          status: "ACKNOWLEDGED",
          message: "ESP32 accepted the manual drive command.",
        };
      }

      return {
        success: false,
        acknowledged: false,
        status: "UNSUPPORTED",
        message: `${command.commandType} is not implemented by the current ESP32 firmware.`,
      };
    } catch (error) {
      return {
        success: false,
        acknowledged: false,
        status: "ERROR",
        message: error instanceof Error ? error.message : String(error),
      };
    }
  }

  async triggerEmergencyStop(): Promise<{ success: boolean; message: string; stoppedAt: string }> {
    const stoppedAt = new Date().toISOString();
    try {
      await this.control("stop");
      return {
        success: true,
        message: "ESP32 accepted a software stop command. This is not a physical power-cut emergency stop.",
        stoppedAt,
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : String(error),
        stoppedAt,
      };
    }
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
