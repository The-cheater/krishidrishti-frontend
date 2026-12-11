# Hardware Integration Checklist
**KRISHIDRISHTI — Your Farm, Your Digital Twin**

Use this checklist when physical Raspberry Pi hardware and trained ML models are ready to be integrated into the KRISHIDRISHTI platform.

---

## 1. Raspberry Pi Files Required

- [ ] **FastAPI Application Entrypoint (`main.py` or `server.py`)**  
  Implements the endpoints listed in `docs/API_DOCUMENTATION.md` and matches schemas in `docs/contracts/`.
- [ ] **Sensor Drivers (`drivers/`)**  
  - NPK optical probe serial/RS485 reader driver.  
  - Capacitive soil moisture probe I2C/analog reader driver.  
  - GPS NMEA parser (UART `ttyAMA0` or USB GPS dongle).  
- [ ] **ML Inference Pipelines (`inference/`)**  
  - Leaf disease classification model weights (`.tflite` or `.onnx` for Pi CPU/NPU acceleration).  
  - Preprocessing script for camera frame capture (format, aspect ratio, normalization).  
  - Postprocessing script converting logits/probabilities into `diseaseName`, `confidencePercent`, `severity`, and `symptomsObserved`.  
- [ ] **Motor & Navigation Controller (`control/`)**  
  - Motor driver PWM signals (H-Bridge L298N / Cytron / Sabertooth).  
  - Safety geofencing validator and hardware E-Stop relay handler.  
  - Autonomous waypoint follower PID loop.  
- [ ] **MQTT Client Bridge (`mqtt_client.py` - if using cellular cloud mode)**  
  - Paho-MQTT client subscribing to `{prefix}/devices/{deviceId}/commands`.  
  - Heartbeat and telemetry publishing loops.

---

## 2. Credentials & Network Configuration

- [ ] **Static IP / Local Hostname**  
  Assigned static IP for Raspberry Pi on the farm LAN (e.g. `192.168.1.100`) or mDNS hostname (`krishi-rover.local`).
- [ ] **API Security Token (`RPI_API_KEY`)**  
  Pre-shared bearer token configured in `.env.local` and Raspberry Pi `config.py`.
- [ ] **MQTT Broker Credentials (if cellular mode)**  
  - Broker URL (e.g. `mqtt.krishidrishti.internal` or HiveMQ/AWS IoT endpoint)  
  - Port (`1883` or `8883` with TLS)  
  - Client Username & Password  
  - CA Root certificate (for TLS mutual authentication)

---

## 3. Hardware Subsystems & Verification

- [ ] **Power Management**  
  - 12V 3S/4S LiFePO4 or Li-Ion battery pack.  
  - Step-down 5V 3A buck converter for Raspberry Pi.  
  - Battery voltage divider / I2C fuel gauge connected to ADC for battery percentage telemetry.
- [ ] **Camera Module**  
  - Raspberry Pi Camera Module v2 / v3 or USB wide-angle macro lens.  
  - Fixed focus set for leaf surface (10–30 cm distance).
- [ ] **Emergency Stop System**  
  - Physical mushroom emergency switch cutting main motor power relay.  
  - Software E-Stop listening on GPIO interrupt and MQTT topic.
- [ ] **Geofencing Verification**  
  - GPS antenna mounted with clear sky view.  
  - Coordinates verified to match farm boundaries.

---

## 4. End-to-End Acceptance Criteria

1. [ ] Raspberry Pi boots, starts `krishi-rover.service`, and responds to `GET /api/v1/heartbeat` with HTTP 200 within 2 seconds.
2. [ ] KRISHIDRISHTI web app Integration Settings shows state `CONNECTED` with green indicator.
3. [ ] Soil probe insertion outputs measured values directly into database with `isDemo: false`.
4. [ ] Captured leaf image results in classified diagnosis with confidence score and organic/chemical remedies displayed.
5. [ ] Emergency stop pressed in web UI immediately halts physical motors within 150 ms.
