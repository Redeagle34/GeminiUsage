# GeminiUsage

Demo project for Feather ESP32 (Arduino framework) that drives a small SSD1306
OLED display and two SG90 servos.

Usage

- Connect a 128x64 I2C SSD1306 to the board (SDA/SCL). Default I2C address 0x3C.
- Connect two SG90 servos to pins 18 and 19 (change in `src/main.cpp` if
  needed). Provide separate 5V power for servos.

Commands via Serial (115200):

- `mood happy` / `mood sad` / `mood surprised` / `mood wink` / `mood neutral` —
  changes face and servo poses
- `servo1 90` — set servo 1 angle (0-180)
- `servo2 45` — set servo 2 angle (0-180)
- `text Hello` — displays a short message on the OLED

Build

```bash
platformio run -e featheresp32-s2
platformio run -t upload -e featheresp32-s2
```

Web Serial Controller (Browser)

This project includes a browser UI that sends serial commands to the ESP32 using
the Web Serial API.

Location:

- `webserial/index.html`

Requirements:

- Chromium-based browser (Chrome or Edge desktop)
- Open page from `http://localhost` (or `https`) to use Web Serial

Run a local static server from the project folder:

```bash
python -m http.server 8000
```

Then open:

- `http://localhost:8000/webserial/`

Usage:

1. Click `Connect` and choose the ESP32 serial port.
2. Use Mood / Look buttons, servo sliders, or manual commands.
3. The log panel shows TX commands and RX serial output from ESP32.

Command mapping used by the UI:

- `mood happy|sad|surprised|wink|neutral`
- `look left|right|up|down|center`
- `servo1 N` (yaw)
- `servo2 N` (pitch)
- `text MESSAGE`
