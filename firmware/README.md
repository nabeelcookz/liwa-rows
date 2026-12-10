# Row sensor (ESP32)

One small sensor kit sits in each rented row. It wakes every 30 minutes, reads the soil, sends the reading over Wi-Fi and goes back to sleep.

**Status:** the firmware is written but has not yet been tested on hardware. The web prototype shows simulated readings until a board is connected. If you build one, record a short video of it working and add it to `proof/`.

## Parts list (per row)

Prices are not listed: check them with a local supplier before buying.

| Part | Purpose | Notes |
| --- | --- | --- |
| ESP32 dev board | Reads sensors, sends data over Wi-Fi | Any common ESP32 board |
| Capacitive soil moisture sensor (v1.2 or v2.0) | Soil moisture | Capacitive, not resistive: resistive probes corrode quickly in salty soil |
| DS18B20 waterproof temperature probe | Soil temperature | Needs a 4.7 kΩ pull-up resistor |
| Analog EC (conductivity) probe and board | Soil salinity | Choose one rated for soil or water; calibrate with two standard solutions |
| Small solar panel, charge module, 18650 battery | Power in the field | The board sleeps between readings to save power |
| Weatherproof box and cable glands | Protects the electronics | Shade it: desert sun heats boxes fast |

## Wiring

| Sensor pin | ESP32 pin |
| --- | --- |
| Moisture sensor AOUT | GPIO 34 |
| EC board analog out | GPIO 35 |
| DS18B20 data | GPIO 4, with 4.7 kΩ to 3.3 V |
| All sensor VCC | 3.3 V |
| All sensor GND | GND |

## Setup

1. Install the Arduino IDE, the ESP32 board package, and the OneWire and DallasTemperature libraries.
2. Open `liwa_rows_sensor/liwa_rows_sensor.ino`.
3. Set the Wi-Fi name and password, `SERVER_URL` and `ROW_ID`.
4. Calibrate on site:
    - **Moisture:** note the raw reading in dry air and in water, and set `MOISTURE_DRY` and `MOISTURE_WET`.
    - **EC:** measure two standard solutions and set `EC_SLOPE` and `EC_OFFSET`.
5. Upload the sketch and watch the Serial Monitor at 115200 baud.

## Limits

- A reading needs Wi-Fi. Without farm Wi-Fi, a phone hotspot or a LoRa gateway is needed.
- A cheap EC probe reads the water around it, so it is a trend signal, not a lab soil test.
- The prototype app has no shared server yet. `SERVER_URL` will point to one once the app moves off the browser.
