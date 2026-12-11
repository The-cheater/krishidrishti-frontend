# Raspberry Pi Onboarding & Integration Guide

**Platform:** KRISHIDRISHTI  
**Target:** Raspberry Pi 4 or 5 with 64-bit Raspberry Pi OS

For beginner-friendly setup instructions—including Raspberry Pi Connect,
copying files, connecting the Pi to the ESP32 over USB, local phone access,
camera/model setup, and safety—start with the
[Raspberry Pi rover beginner guide](./RASPBERRY_PI_ROVER_BEGINNER_GUIDE.md).

## Current implementation status

The app contains a Raspberry Pi FastAPI adapter, but this repository does not
include a complete Pi bridge application. Pi-to-ESP32 command forwarding,
camera streaming, and on-Pi disease inference need to be implemented and
tested. Do not select FastAPI mode expecting those features to work before the
bridge is ready.

The ESP32 local-Wi-Fi setup is documented in
[ESP32 Wi-Fi setup](./ESP32_WIFI_SETUP.md). Cellular/cloud MQTT is future work:
the app's current MQTT adapter does not connect to a broker or deliver
commands. Never expose the unauthenticated ESP32 HTTP API to the public
internet.

## FastAPI endpoints expected by the app

The Pi bridge must implement:

- `GET /api/v1/heartbeat`
- `GET /api/v1/rover/telemetry`
- `POST /api/v1/rover/command`
- `POST /api/v1/rover/emergency-stop`
- `GET /api/v1/sensors/npk?field_id=...`
- `GET /api/v1/sensors/irrigation?field_id=...`
- `POST /api/v1/inference/leaf-disease`

See the app's [API documentation](./API_DOCUMENTATION.md), the adapter
implementation at
[`fastapi-lan-adapter.ts`](../lib/adapters/fastapi-lan-adapter.ts), and the
[contract examples](./contracts/). The Pi should require and validate an API
token before accepting control commands.

## Configure the app after the bridge is tested

1. Run the app and Pi bridge on a trusted local network.
2. In **Integration Settings**, choose **Local Wi-Fi / LAN (FastAPI)**.
3. Enter the Pi's LAN address, such as `http://<pi-ip>:8000`, and the matching
   device ID and API token.
4. Save the settings and test the connection. A successful heartbeat confirms
   connectivity only; test sensors, commands, camera, and emergency stop
   separately before field use.

Raspberry Pi Connect is for Pi administration; it does not host the app or
create a public control tunnel. For remote operation, add authentication,
authorization, HTTPS, a private VPN or properly secured relay, and a tested
physical emergency stop. Do not port-forward a development server or rover
control API.
