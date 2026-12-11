import { IHardwareAdapter } from "./hardware-adapter.interface";
import { FastApiLanAdapter } from "./fastapi-lan-adapter";
import { MqttCloudAdapter } from "./mqtt-cloud-adapter";
import { MockDemoAdapter } from "./mock-demo-adapter";
import { Esp32WifiAdapter } from "./esp32-wifi-adapter";
import prisma from "../prisma";

let cachedAdapter: IHardwareAdapter | null = null;
let cachedConfigKey: string = "";

export async function getActiveHardwareAdapter(): Promise<IHardwareAdapter> {
  // Query DB integration config
  let mode = process.env.CONNECTION_MODE || "demo";
  let lanBaseUrl = process.env.RPI_BASE_URL || "http://192.168.1.100:8000";
  let esp32BaseUrl = process.env.ESP32_BASE_URL || "http://192.168.4.1";
  let deviceId = process.env.RPI_DEVICE_ID || "krishi-rover-01";
  let apiKey = process.env.RPI_API_KEY || "";
  let mqttBrokerUrl = process.env.MQTT_BROKER_URL || "mqtt://localhost";
  let mqttPort = Number(process.env.MQTT_PORT || 1883);
  let mqttUsername = process.env.MQTT_USERNAME || "";
  let mqttPassword = process.env.MQTT_PASSWORD || "";
  let mqttTopicPrefix = process.env.MQTT_TOPIC_PREFIX || "krishidrishti";

  try {
    const configs = await prisma.integrationConfig.findMany();
    for (const c of configs) {
      if (c.key === "connection_mode") mode = c.value;
      if (c.key === "rpi_base_url") lanBaseUrl = c.value;
      if (c.key === "esp32_base_url") esp32BaseUrl = c.value;
      if (c.key === "rpi_device_id") deviceId = c.value;
      if (c.key === "rpi_api_key") apiKey = c.value;
      if (c.key === "mqtt_broker_url") mqttBrokerUrl = c.value;
      if (c.key === "mqtt_port") mqttPort = Number(c.value);
      if (c.key === "mqtt_username") mqttUsername = c.value;
      if (c.key === "mqtt_password") mqttPassword = c.value;
      if (c.key === "mqtt_topic_prefix") mqttTopicPrefix = c.value;
    }
  } catch {
    // If DB is not reachable during early startup, fallback to env
  }

  const currentKey = JSON.stringify({
    mode, lanBaseUrl, esp32BaseUrl, deviceId, apiKey, mqttBrokerUrl, mqttPort,
    mqttUsername, mqttPassword, mqttTopicPrefix,
  });
  if (cachedAdapter && cachedConfigKey === currentKey) {
    return cachedAdapter;
  }

  cachedConfigKey = currentKey;

  if (mode === "lan") {
    cachedAdapter = new FastApiLanAdapter({
      deviceId,
      lanBaseUrl,
      apiKey,
      timeoutMs: 3000,
    });
  } else if (mode === "esp32") {
    cachedAdapter = new Esp32WifiAdapter({
      deviceId,
      lanBaseUrl: esp32BaseUrl,
      timeoutMs: 3000,
    });
  } else if (mode === "cloud") {
    cachedAdapter = new MqttCloudAdapter({
      deviceId,
      mqttBrokerUrl,
      mqttPort,
      mqttUsername,
      mqttPassword,
      mqttTopicPrefix,
    });
  } else {
    cachedAdapter = new MockDemoAdapter();
  }

  return cachedAdapter;
}
