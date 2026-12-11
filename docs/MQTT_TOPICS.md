# KRISHIDRISHTI MQTT Topic Specifications
**Version:** 1.0.0  
**Default Prefix:** `krishidrishti`

All MQTT communication between the cloud broker and the Raspberry Pi is organized hierarchically by device identifier.

---

## Topic Hierarchy

```text
{prefix}/
  └── devices/
        └── {deviceId}/
              ├── heartbeat               (Publish by RPi, QoS 1)
              ├── telemetry               (Publish by RPi, QoS 0 or 1)
              ├── commands                (Subscribe by RPi, QoS 2)
              ├── commands/ack            (Publish by RPi, QoS 2)
              ├── commands/emergency_stop (Subscribe by RPi, QoS 2)
              ├── sensors/
              │     ├── npk               (Publish by RPi, QoS 1)
              │     └── irrigation        (Publish by RPi, QoS 1)
              └── inference/
                    └── disease           (Publish by RPi, QoS 1)
```

---

## 1. Device Heartbeat
- **Topic:** `{prefix}/devices/{deviceId}/heartbeat`
- **Direction:** Raspberry Pi -> Cloud Broker
- **Frequency:** Every 15 seconds
- **QoS:** 1 (Retained: true)
- **Payload Schema:** `docs/contracts/device-heartbeat.example.json`

## 2. Rover Live Telemetry
- **Topic:** `{prefix}/devices/{deviceId}/telemetry`
- **Direction:** Raspberry Pi -> Cloud Broker
- **Frequency:** 1 Hz during active patrol, 0.1 Hz when idle
- **QoS:** 0
- **Payload Schema:** `docs/contracts/rover-telemetry.example.json`

## 3. Rover Commands & Mission Control
- **Topic:** `{prefix}/devices/{deviceId}/commands`
- **Direction:** Cloud Platform -> Raspberry Pi
- **QoS:** 2 (Exactly Once Delivery)
- **Payload Schema:** `docs/contracts/rover-command.example.json`

## 4. Command Acknowledgement
- **Topic:** `{prefix}/devices/{deviceId}/commands/ack`
- **Direction:** Raspberry Pi -> Cloud Platform
- **QoS:** 2
- **Payload:**
```json
{
  "commandId": "cmd-20261130-9941",
  "deviceId": "krishi-rover-01",
  "status": "EXECUTING",
  "acknowledgedAt": "2026-11-30T07:35:11.210Z",
  "errorMessage": null
}
```

## 5. Emergency Stop (Direct Hardware Trigger)
- **Topic:** `{prefix}/devices/{deviceId}/commands/emergency_stop`
- **Direction:** Cloud Platform -> Raspberry Pi
- **QoS:** 2
- **Payload:**
```json
{
  "emergencyStop": true,
  "timestamp": "2026-11-30T07:35:12.000Z",
  "reason": "Operator Emergency Stop Requested via Dashboard"
}
```

## 6. Soil NPK Measurements & Predictions
- **Topic:** `{prefix}/devices/{deviceId}/sensors/npk`
- **Direction:** Raspberry Pi -> Cloud Platform
- **QoS:** 1
- **Payload Schema:** `docs/contracts/npk-reading.example.json`

## 7. Leaf Disease Inferences
- **Topic:** `{prefix}/devices/{deviceId}/inference/disease`
- **Direction:** Raspberry Pi -> Cloud Platform
- **QoS:** 1
- **Payload Schema:** `docs/contracts/disease-detection.example.json`
