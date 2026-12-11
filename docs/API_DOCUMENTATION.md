# KRISHIDRISHTI API Documentation
**Version:** 1.0.0  
**Base URL:** `/api`  
**Authentication:** Bearer token via `Authorization: Bearer <API_KEY>` or API Key header `X-Device-Id: <DEVICE_ID>` for device telemetry endpoints.

---

## 1. System Health & Integration Status

### `GET /api/integration/status`
Returns the current active connection state to the selected device adapter:
Raspberry Pi FastAPI, local PaddyRover ESP32, demo, or the planned MQTT bridge.

**Response `200 OK`:**
```json
{
  "success": true,
  "adapterId": "fastapi-lan",
  "adapterName": "Raspberry Pi Local LAN (FastAPI)",
  "isDemo": false,
  "state": "CONNECTED", // "NOT_CONNECTED" | "DEMO_MODE" | "CONNECTED" | "OFFLINE" | "SYNCHRONIZING" | "ERROR"
  "lastHeartbeat": {
    "version": "1.0",
    "deviceId": "krishi-rover-01",
    "uptimeSeconds": 14280,
    "batteryPercentage": 82,
    "status": "patrolling"
  },
  "timestamp": "2026-11-30T07:35:12.000Z"
}
```

### `GET /api/integration/config`
Fetches current integration parameters (passwords masked).

### `POST /api/integration/config`
Updates integration configuration dynamically without restarting the server.
**Request Body:**
```json
{
  "connection_mode": "lan", // "lan" | "esp32" | "cloud" | "demo"
  "rpi_base_url": "http://192.168.1.100:8000",
  "rpi_device_id": "krishi-rover-01",
  "rpi_api_key": "<configured server-side token>",
  "mqtt_broker_url": "mqtt://broker.hivemq.com",
  "mqtt_port": "1883",
  "mqtt_topic_prefix": "krishidrishti"
}
```

For a direct PaddyRover ESP32 local connection, use
`connection_mode: "esp32"` and set `esp32_base_url` to the ESP32's private
Wi-Fi address (for example `http://192.168.4.1`). The server proxies a limited
set of supported firmware controls through `POST /api/rover/esp32`; see
[ESP32 Wi-Fi setup](./ESP32_WIFI_SETUP.md). Do not expose this unauthenticated
HTTP connection outside a trusted local network.

### `GET /api/rover/esp32?action=state|sensors|wifi|wifi-scan|i2c|air-test|soil-test|npk`
Reads the matching ESP32 firmware endpoint. `wifi-scan&start=1` starts a scan;
`wifi-scan-results` retrieves its results after it completes.

### `POST /api/rover/esp32`
Accepts a limited action object (`drive`, `motor`, `plunger`, `servo`, `led`,
`stop`, or `keepalive`) and forwards it to the ESP32 firmware over the
configured private IPv4 address. This is an operator-control endpoint and must
only be used on a trusted local network.

---

## 2. Farms & Fields Management

### `GET /api/farms`
List all registered farms with field counts and registered hardware devices.

### `POST /api/farms`
Register a new farm entity.

### `GET /api/fields?farmId=<ID>`
Retrieve all registered fields for a given farm, along with their latest soil moisture, NPK values, disease detections, and sampling points count.

### `POST /api/fields`
Register a new agricultural field.
**Request Body:**
```json
{
  "farmId": "optional-uuid",
  "name": "South Terrace",
  "crop": "Bell Peppers · Fruiting",
  "areaAcres": 3.8,
  "soilType": "Sandy Loam",
  "irrigationType": "Drip",
  "latitude": 37.7761,
  "longitude": -122.4205,
  "boundaryGeoJSON": {
    "type": "Polygon",
    "coordinates": [[...]]
  }
}
```

### `GET /api/fields/:id/sampling-points`
List exact sampling point locations within a specific field.

### `POST /api/fields/:id/sampling-points`
Register a new GPS-referenced sampling point within a field.
```json
{
  "label": "ST-SP1 (North Ridge)",
  "latitude": 37.7763,
  "longitude": -122.4203,
  "description": "High slope nutrient monitoring point"
}
```

---

## 3. Soil NPK & Sensor Telemetry

### `GET /api/npk?fieldId=<FIELD_ID>`
Fetches historical and latest NPK readings for an exact field.

### `POST /api/npk`
Ingests measured raw sensor telemetry and optional ML predictions.
```json
{
  "fieldId": "field-north-orchard",
  "samplingPointId": "sp-no-01",
  "deviceId": "krishi-rover-01",
  "rawMeasurements": {
    "nitrogenPpm": 42.0,
    "phosphorusPpm": 28.5,
    "potassiumPpm": 186.0,
    "ph": 6.4,
    "soilMoisturePercent": 58.2,
    "soilTemperatureCelsius": 21.4
  },
  "predictions": {
    "predictedNitrogenPpm": 44.0,
    "predictedPhosphorusPpm": 30.0,
    "predictedPotassiumPpm": 190.0,
    "fertilizerRequired": false,
    "recommendedFertilizerType": "None",
    "recommendedAmountKgPerAcre": 0,
    "modelConfidence": 0.94,
    "modelVersion": "kd-soil-v1"
  },
  "isDemo": false
}
```

---

## 4. Irrigation Assessment

### `POST /api/irrigation`
Records soil moisture and evaluates irrigation decisions.
```json
{
  "fieldId": "field-east-meadow",
  "samplingPointId": "sp-em-01",
  "deviceId": "krishi-rover-01",
  "rawMeasurements": {
    "soilMoisturePercent": 32.0,
    "ambientTemperatureCelsius": 28.0,
    "ambientHumidityPercent": 46.0
  },
  "predictions": {
    "irrigationRequired": true,
    "optimalMoisturePercent": 50.0,
    "modelConfidence": 0.91,
    "reasoning": "Moisture is below 40% threshold for Wheat."
  },
  "isDemo": false
}
```

---

## 5. Leaf Disease Detection

### `GET /api/disease?fieldId=<ID>`
Lists detection history with image previews, severity badges, and treatment suggestions.

### `POST /api/disease`
Ingests camera inference payload.
```json
{
  "fieldId": "field-north-orchard",
  "imagePath": "/uploads/leaves/leaf-01.jpg",
  "diseaseName": "Early Blight",
  "diseaseClass": "fungal",
  "confidence": 88.5,
  "severity": "moderate",
  "affectedArea": 12.0,
  "treatmentRecommendation": "Prune lower infected foliage and apply copper fungicide spray.",
  "isDemo": false
}
```

---

## 6. Rover Command Architecture

### `POST /api/rover/command`
Issues a rover mission or movement command. Validates geofence coordinates against registered field boundaries.
**Safety Guarantee:** In demo mode or when physical adapter is not verified, motor execution remains explicitly disabled (`executionDisabled: true`).

**Supported Commands:**
- `START_MISSION`
- `PAUSE_MISSION`
- `RESUME_MISSION`
- `STOP_MISSION`
- `EMERGENCY_STOP`
- `NAVIGATE_WAYPOINT`
- `MANUAL_MOVE`
- `TRIGGER_SAMPLE`

### `POST /api/rover/emergency-stop`
Immediate E-Stop broadcast. Halts all active patrols and updates device status.
