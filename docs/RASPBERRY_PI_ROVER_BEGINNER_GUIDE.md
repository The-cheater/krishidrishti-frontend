# Raspberry Pi + KRISHIDRISHTI: Beginner Setup Guide

This guide explains how to prepare a Raspberry Pi on the rover, connect to it
with Raspberry Pi Connect, and work toward a phone interface for rover control,
soil readings, camera video, and crop-disease analysis.

It is a staged setup guide, not a claim that every feature is already working.
The Pi-to-ESP32 bridge, camera streaming, and on-Pi disease inference still need
to be implemented and tested before the app can use them.

## 1. The simple picture

```text
Phone browser
    │ same farm Wi-Fi, or a later secured VPN
    ▼
KRISHIDRISHTI app (currently easiest to run on your laptop)
    │ local Wi-Fi: Raspberry Pi FastAPI service
    ▼
Raspberry Pi on the rover
    ├── camera: capture images / run a disease model
    └── USB serial: send commands to and read data from the ESP32
                         ├── motors and servos
                         └── existing air / soil / RS485 soil probe
```

The Pi is the bridge between the app and the rover. The ESP32 should continue
to handle the motors, servos, and its attached sensors. Connect the Pi to the
ESP32 with a **USB data cable** for the first version; do not connect Pi GPIO
pins to the rover's motor-power wiring.

## 2. What works now, and what does not

| Feature | Current status |
| --- | --- |
| ESP32 motor, plunger, servo, and sensor firmware | Exists. It has a USB serial command interface and a local Wi-Fi HTTP interface. |
| Simple KRISHIDRISHTI controls using the ESP32's local Wi-Fi | The app has an ESP32 connection mode and a farmer-oriented control panel. It requires the app server and ESP32 to be reachable on the same trusted LAN. |
| Raspberry Pi FastAPI connection mode | The app adapter expects a Pi service, but this repository does **not** contain a complete working Pi bridge service. |
| Pi camera live video | Not implemented in the app or rover firmware. Adding a Pi camera alone will not make video appear in the app. |
| Crop-disease model running on the Pi | Not implemented. A model file, camera capture, preprocessing, inference, and app integration are still needed. |
| NPK / soil data in the Pi adapter | The app defines expected FastAPI calls and data contracts. The Pi reader and complete farmer-screen workflow still need implementing and validating. |
| Cellular / public cloud control | Not ready. The current MQTT adapter does not connect to a broker or deliver commands. |
| Autonomous waypoint driving | Not supported by the current rover firmware. Do not enable it from a demo screen. |

**Recommended order:** first verify local control and real sensor readings with
the existing ESP32 connection. Then add the Pi bridge and camera/model as
separate, tested steps. Use the `lan` (FastAPI) mode only after that bridge
exists and has passed the safety checks below.

## 3. What Raspberry Pi Connect does

Raspberry Pi Connect lets you remotely open a shell or desktop session on a
Pi that is set up and signed in to the service. It is useful for administering
the Pi and editing/running its files.

It does **not** by itself:

- host the KRISHIDRISHTI website;
- connect the website to the rover;
- make the Pi's FastAPI service available to the public internet; or
- provide a secure remote-control tunnel for the rover.

For initial setup, connect the Pi and laptop to the same Wi-Fi. Install Raspberry
Pi OS 64-bit, create your own account, connect the Pi to the farm/lab Wi-Fi, and
enable Raspberry Pi Connect using the Raspberry Pi OS interface. Sign in with
your Raspberry Pi account and confirm you can open a remote shell. Menu names
can differ by OS release; follow the current Raspberry Pi Connect setup shown
by Raspberry Pi OS.

Do not put Wi-Fi passwords, API keys, or model-provider credentials in this
guide, a public repository, or screenshots. Store credentials only on the
devices that need them.

## 4. Prepare the hardware safely

You will need:

- Raspberry Pi 4 or 5 with 64-bit Raspberry Pi OS and a suitable power supply;
- a good-quality microSD card;
- a USB **data** cable between the Pi and ESP32;
- a Raspberry Pi camera module or supported USB camera, if you want images;
- the existing ESP32, sensors, motor driver, and rover emergency-stop switch.

Keep the Pi's power separate from motor wiring until the rover's power
electronics have been checked. Do not power motors from Pi pins or the Pi's
5 V output. A camera mounted on pan/tilt servos needs a secure mount and
verified servo limits. The current firmware's servo outputs do not provide a
camera image or a camera stream.

Before any wheel test, put the rover on a stable stand so its wheels are clear
of the floor, keep the physical emergency stop within reach, and test at the
lowest practical motor speed.

## 5. Prepare the Pi using Raspberry Pi Connect

Open the Pi's terminal from Raspberry Pi Connect. These commands run **on the
Pi**, not in Windows PowerShell:

```bash
sudo apt update
sudo apt full-upgrade -y
sudo apt install -y python3-venv python3-pip
mkdir -p ~/paddyrover
cd ~/paddyrover
```

Create an isolated Python environment for the future bridge:

```bash
python3 -m venv --system-site-packages .venv
source .venv/bin/activate
python -m pip install --upgrade pip
python -m pip install fastapi uvicorn pyserial
```

The commands above install libraries only; **they do not install the missing
bridge application**. That application still needs to be written. Keep the
project in your home folder while developing; a service under `/opt` can be
set up later after the bridge has been tested.

### Getting files onto the Pi

Choose one method:

1. **Git:** clone the project or a dedicated bridge repository if it is
   available to your GitHub account. Do not commit local secrets.
2. **Copy from your Windows laptop over the same Wi-Fi:** use Windows OpenSSH
   `scp` to copy the bridge folder to `your-Pi-username@<pi-ip>:/home/your-Pi-username/paddyrover/`.
   Replace the example username and address with the ones shown for your Pi.
3. **Raspberry Pi Connect shell:** create/edit small files in the terminal.
   This is practical for configuration and short scripts, not a substitute for
   a tested bridge implementation.

Do not copy the whole web app's `node_modules` folder to the Pi. In the
recommended first setup, the laptop runs the web app and the Pi runs the rover
bridge.

## 6. Check the ESP32 and camera before writing the bridge

### Check the ESP32 USB serial connection

Connect the Pi and ESP32 with the USB data cable. In the Pi terminal:

```bash
python -m pip install pyserial
python -m serial.tools.list_ports -v
ls -l /dev/serial/by-id/
```

Use the serial device name shown on your Pi (often under `/dev/serial/by-id/`,
`/dev/ttyUSB*`, or `/dev/ttyACM*`); do not assume it is always `ttyUSB0`.
If the Pi reports permission denied, add your account to the serial-access
group and sign out and back in:

```bash
sudo usermod -aG dialout "$USER"
```

The firmware serial interface uses **115200 baud**, one command per line. Its
read-only checks include `PING`, `STATUS`, and `SENS`; `SENS` returns a line
starting with `SENS ` followed by JSON. It also accepts `S` to stop and `K` as
a motion keep-alive. See
[`RoverUart.h`](../../Paddy_rover_prod/include/RoverUart.h) for the full list.

For a first serial check, use a serial terminal such as `minicom` and send
`PING`, then `S`, then `SENS`. Close that terminal before starting any bridge
service. Only one program should own the ESP32 serial port at a time.
If needed, install the terminal with `sudo apt install -y minicom`.

The Pi bridge must parse sensor output carefully, ignore informational lines
that begin with `#`, handle `ERR` responses, and report stale/missing readings
as unavailable rather than inventing values.

### Check the camera

For a Raspberry Pi camera on a current Raspberry Pi OS release:

```bash
sudo apt install -y python3-picamera2
rpicam-hello -t 5000
```

Older OS releases may use `libcamera-hello` instead. Confirm that a still image
can be captured before attempting inference. Camera capture is a separate
feature from the ESP32 sensor and motor connection.

## 7. Build the Pi bridge before selecting FastAPI mode

The Pi service must implement the paths below. The exact request headers and
JSON fields are defined by the app's
[`fastapi-lan-adapter.ts`](../lib/adapters/fastapi-lan-adapter.ts),
[`contracts.ts`](../lib/types/contracts.ts), and examples in
[`docs/contracts/`](./contracts).

| Pi endpoint | Purpose |
| --- | --- |
| `GET /api/v1/heartbeat` | Pi/device online state. |
| `GET /api/v1/rover/telemetry` | Real rover status and telemetry. |
| `POST /api/v1/rover/command` | Validate and safely translate an app command to ESP32 serial. |
| `POST /api/v1/rover/emergency-stop` | Stop the rover and confirm the result. |
| `GET /api/v1/sensors/npk?field_id=...` | Latest measured soil/NPK reading and separately labeled predictions. |
| `GET /api/v1/sensors/irrigation?field_id=...` | Latest measured moisture and separately labeled irrigation assessment. |
| `POST /api/v1/inference/leaf-disease` | Receive an image, run the model, and return a detection result. |

The app sends `X-Device-Id`; it can also send `Authorization: Bearer <token>`
when an API key is configured. The bridge should validate the token and reject
unknown commands. Add a separate, authenticated camera-stream route and update
the app UI to use it; the endpoint list above does not include video.

Important contract gaps to solve honestly:

- The rover does not currently provide GPS, battery percentage, wheel RPM,
  obstacle distance, or all the other fields in the app's full telemetry
  contract. Do not fill missing values with made-up “live” values. Add the
  hardware and measurements, or change the contract/UI to show “not
  available”.
- The ESP32's RS485 sensor register mapping is not confirmed for every probe.
  Verify the exact sensor model, register map, units, and calibration against
  its manufacturer and a trusted soil test before relying on NPK readings.
- The current rover does not include a water pump/irrigation actuator. It can
  display a validated irrigation assessment only after the sensor and
  thresholds are verified; it cannot irrigate a field without suitable
  hardware and control code.
- The existing app adapter defines calls for readings and inference, but that
  does not mean every farmer-facing screen is already wired to those calls.
  Each screen and data-save workflow must be connected and tested.
- The app's disease-record endpoint currently supplies fallback example values
  when some fields are omitted. Do not send incomplete Pi inference results to
  it and treat those defaults as a diagnosis; add strict validation before
  connecting the model output to saved farmer records.

For local development, run the completed bridge on the Pi bound to its LAN
interface on port `8000`. Check `http://<pi-ip>:8000/docs` from a laptop on the
same Wi-Fi. Do not make the API publicly reachable just to make this test pass.

## 8. Add disease detection as a separate project step

The Pi needs all of the following before a disease result can show in the app:

1. A camera that captures a clear leaf image at a repeatable distance and
   lighting.
2. A model trained or validated for the actual crop and disease categories
   you want to detect. A small quantized model (for example, TensorFlow Lite
   or ONNX Runtime on the CPU) may run on a Pi, but speed and accuracy depend
   on the specific Pi and model.
3. Preprocessing that matches the model's training (image size, color order,
   normalization) and postprocessing that maps model outputs to the app's
   disease contract.
4. A FastAPI inference endpoint that returns the model name/version,
   confidence, image reference, and timestamp. Save images in a defined
   location; do not return a path that only exists on the Pi if the app server
   cannot access it.
5. A user-interface workflow that displays the actual returned result and
   labels it as a model estimate.

Do not treat example model weights or demo payloads as diagnoses. If confidence
is low or the image is poor, show “unable to identify—take another photo” and
ask a local agriculture expert to verify. Disease advice must not
automatically trigger chemical application or rover movement.

## 9. Connect the app on the same Wi-Fi

For the first test, keep the Next.js app on your laptop and the Pi on the same
Wi-Fi. The laptop running Next.js must be able to reach the Pi; the phone only
needs to reach the laptop's web address.

1. Start the app on the laptop in development mode, bound to the LAN:
   ```bash
   npm run dev -- --hostname 0.0.0.0
   ```
2. On the phone, open `http://<laptop-ip>:3000` while connected to that same
   Wi-Fi. Allow the laptop through its firewall for this trusted private
   network if Windows asks.
3. In KRISHIDRISHTI, open **Integration Settings**.
4. Only after the Pi bridge is running, choose **Local Wi-Fi / LAN (FastAPI)**.
5. Set the Pi address to `http://<pi-ip>:8000`, use the same device ID and API
   token configured in the bridge, save, then test the connection.

If you are only testing the ESP32's existing local interface, choose
**PaddyRover ESP32 · Local Wi-Fi** instead and enter the ESP32's current LAN
address. The Pi FastAPI mode will not work until its bridge has been built.
The app must be restarted or reconfigured if the laptop/Pi IP address changes.

## 10. Remote access and deployment

Raspberry Pi Connect is for administering the Pi; it is not the path for
opening the farmer web app from anywhere. For remote use, the app server must
also be running and the app server must be able to reach the Pi. A website
hosted on an unrelated cloud server cannot call a private address such as
`192.168.x.x` on your farm network.

After local operation is proven, use a private VPN between the phone and the
network/device running the app and Pi bridge, or design a properly secured
cloud relay. Before any remote motor control, add user authentication,
authorization, HTTPS, API-token validation, rate limits, command expiry,
logging, and a tested physical emergency stop. Restrict rover control APIs to
the trusted network/VPN. **Never port-forward the unauthenticated ESP32 web
interface or the development app to the public internet.**

The current app is a development setup, not a production deployment. Its
database, user authentication, uploaded-image storage, and remote device
security need a production design before it is used by farmers over the
internet.

## 11. Safe test order

1. With rover power off, connect the Pi and ESP32 USB cable and identify the
   serial device.
2. Power up and send only `PING`, `STATUS`, and `SENS`; compare readings with
   known conditions.
3. Run the app and Pi bridge on the same Wi-Fi; test heartbeat and read-only
   telemetry first.
4. Test a short, low-speed drive command with the rover's wheels raised and
   the physical emergency stop ready. Confirm that a lost connection stops
   motion.
5. Test the camera still image, then model inference, then display results.
6. Only after each step passes should you test in a clear, controlled area.

The ESP32 UART firmware has a motion watchdog: motion stops if keep-alive
commands are not received for the configured interval (currently 2 seconds by
default). Any bridge that commands continuous movement must handle that
watchdog correctly and must send stop commands on timeout, disconnect, errors,
or app release of a drive control. The Pi software emergency stop is not a
replacement for a physical motor-power emergency stop.

## 12. Quick troubleshooting

| Problem | Check |
| --- | --- |
| Raspberry Pi Connect cannot reach the Pi | Confirm the Pi is powered, online, signed in to the correct account, and Connect is enabled. |
| `pyserial` shows no ESP32 port | Try a known USB data cable, inspect `python -m serial.tools.list_ports -v`, and check the Pi's USB devices. |
| Serial access is denied | Add your Pi account to `dialout`, then sign out and back in. Close other serial-monitor programs. |
| `/docs` does not open | Confirm the bridge is actually running, the Pi IP/port are correct, and both devices are on the same Wi-Fi. |
| App says offline | From the laptop running Next.js, open `http://<pi-ip>:8000/docs`; check the configured base URL, firewall, device ID, and token. |
| Phone cannot open the app | Use the laptop's LAN IP, not the ESP32 or Pi IP; keep the phone and laptop on the same Wi-Fi and allow the app through the laptop firewall. |
| No camera image | Test the camera on the Pi first. The current app has no Pi camera stream until its route and UI are implemented. |
| Sensor values look wrong | Stop using them for decisions. Check sensor model/register map, wiring, units, calibration, and compare with a trusted measurement. |

## Related project documentation

- [Raspberry Pi API onboarding](./RPI_ONBOARDING_GUIDE.md)
- [FastAPI and app API contracts](./API_DOCUMENTATION.md)
- [Hardware integration checklist](./HARDWARE_INTEGRATION_CHECKLIST.md)
- [ESP32 Wi-Fi setup](./ESP32_WIFI_SETUP.md)
- [ESP32 UART command reference](../../Paddy_rover_prod/include/RoverUart.h)
