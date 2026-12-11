# Connect PaddyRover ESP32 to KRISHIDRISHTI over Wi-Fi

This guide connects the firmware in `Paddy_rover_prod` to the farmer app in
`krishidrishti`. It is for local testing on a trusted network, not public
internet access.

## What talks to what?

The phone or browser opens KRISHIDRISHTI. The Next.js app server then sends
requests to the ESP32's built-in HTTP API. The app server and ESP32 must be able
to reach each other on the same local Wi-Fi network. The browser does not talk
to the ESP32 directly.

```text
Browser → KRISHIDRISHTI app server → local Wi-Fi → PaddyRover ESP32
```

## 1. Prepare and start the rover

1. In `Paddy_rover_prod/include`, copy `secrets.example.h` to `secrets.h`.
2. Put your farm Wi-Fi name/password and a new fallback access-point password
   in `secrets.h`. Do not commit `secrets.h`.
3. Keep the wheels raised for the first powered test. Have a person beside the
   rover and a way to remove motor power. The firmware's web stop is software;
   it is not a physical emergency power switch.
4. Build and upload the firmware over USB using PlatformIO:

   ```powershell
   cd D:\PaddyRover\Paddy_rover_prod
   pio run
   pio run -t upload
   pio device monitor
   ```

5. After boot, read the serial output:
   - If it joined your farm router, it prints the ESP32's IP address.
   - If it could not join, it starts the `PaddyRover` Wi-Fi access point. Its
     default address is `192.168.4.1`; the password is `WIFI_AP_PASS` in your
     private `secrets.h`.

## 2. Put the app server and ESP32 on the same network

Choose one:

- **Farm router (recommended):** connect the ESP32 and the computer running the
  app to the same router. Use the IP printed in the serial monitor.
- **Rover access point:** connect the computer running the app to the
  `PaddyRover` Wi-Fi network and use `http://192.168.4.1`. Internet access may
  be unavailable while connected this way.

If you are running the app on a different computer from the one you use to
open it in a browser, that app-hosting computer must also be on the same Wi-Fi
as the rover.

## 3. Start KRISHIDRISHTI and set the rover address

Open PowerShell:

```powershell
cd D:\PaddyRover\krishidrishti
npm install
npm run dev -- --hostname 0.0.0.0
```

On the app-hosting computer, open `http://localhost:3000`. To open the app on a
phone connected to the same Wi-Fi, use the computer's local IP instead, for
example `http://192.168.1.20:3000` (Windows may ask you to allow Node.js through
the private-network firewall). Then:

1. Select **Settings → Integration Settings**.
2. Select **PaddyRover ESP32 · Local Wi-Fi**.
3. Enter the rover address, including `http://`:
   - Rover access point: `http://192.168.4.1`
   - Farm router: use the IP printed in the ESP32 serial monitor, for example
     `http://192.168.1.42`
4. Select **Save Settings**, then **Test Connection**. A successful test means
   the app server received the ESP32's state JSON.
5. Open **Rover** to use the farmer-friendly drive, camera-position, sensor,
   and soil sampler controls.

If it stays offline, check the address, confirm both devices are on the same
network, and open `http://<rover-ip>/api/state` from a device on that Wi-Fi.

## What works in this connection

The Rover page sends drive, stop, sampler and camera-position commands directly
to the ESP32 firmware. Air and soil readings come from the rover's sensors.
They are displayed in the Rover page but are not yet saved to the app's field
history. Live camera video is not available until a camera and video stream
are added to the rover.

The current ESP32 firmware does **not** report GPS coordinates or battery
level, and it does **not** implement autonomous waypoint missions. The app
does not invent those values in ESP32 mode. Soil register meanings should be
confirmed for the exact probe before using its NPK readings for farm decisions.

## Can I deploy the app?

You can deploy the web app, but **live ESP32 control only works when the app
server can reach the ESP32's private Wi-Fi address**. A normal public cloud host
cannot route to an address such as `192.168.1.42`. For a farm-local deployment,
run the app server on a computer or Raspberry Pi connected to the same farm
router, and let farmers open that server from the local network.

Do not port-forward the ESP32 or expose its HTTP port to the internet. Its
current firmware API has no login and no HTTPS, and this app does not yet have
user authentication. Treat this as a trusted-LAN prototype, not a public
production control system.

## Later: cellular / remote access

For remote operation, use a Raspberry Pi or another secured gateway on the
rover. It can communicate with the ESP32 locally (the firmware already has a
USB serial text interface) and make an **outbound TLS connection** to an
authenticated MQTT broker. The cloud app can then exchange commands and
telemetry through that broker; do not make the ESP32 itself publicly reachable.

The app's current MQTT adapter is scaffolding only: it does not yet connect to a
broker or publish commands. A real gateway service, broker credentials/TLS,
device authentication, command acknowledgements, and physical emergency-stop
hardware are still required before cellular control or production deployment.
