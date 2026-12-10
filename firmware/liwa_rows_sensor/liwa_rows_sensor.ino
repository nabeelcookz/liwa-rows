/*
  Liwa Rows: row sensor (ESP32)
  Reads soil moisture, soil temperature and soil salinity (EC) in one farm row
  and posts them as JSON to the Liwa Rows server every READ_INTERVAL_MIN minutes,
  sleeping in between to save the battery.

  Status: written for the hackathon; not yet compiled or tested on hardware. The web prototype uses a simulated sensor
  until a board is wired up. See firmware/README.md for parts and wiring.

  Board: any ESP32 dev board (Arduino core for ESP32).
  Libraries: OneWire, DallasTemperature (Library Manager).
*/

#include <WiFi.h>
#include <HTTPClient.h>
#include <OneWire.h>
#include <DallasTemperature.h>

// ---------- settings: change these ----------
const char* WIFI_SSID     = "your-wifi";          // farm Wi-Fi or a phone hotspot
const char* WIFI_PASSWORD = "your-password";
const char* SERVER_URL    = "https://example.com/api/readings";  // where readings are sent
const char* ROW_ID        = "r1";                 // the row this sensor sits in
const int   READ_INTERVAL_MIN = 30;

// ---------- pins ----------
const int PIN_MOISTURE = 34;   // capacitive soil moisture sensor, analog out
const int PIN_EC       = 35;   // analog EC/TDS probe board, analog out
const int PIN_TEMP     = 4;    // DS18B20 data line (4.7 kOhm pull-up to 3.3 V)

// ---------- calibration: measure these on site ----------
// Moisture: raw reading with the probe in dry air and in a glass of water.
const int MOISTURE_DRY = 3300;
const int MOISTURE_WET = 1350;
// EC: slope and offset from two calibration solutions (for example 1.41 and 12.88 dS/m).
const float EC_SLOPE  = 0.0042;   // dS/m per ADC count, placeholder until calibrated
const float EC_OFFSET = 0.0;

OneWire oneWire(PIN_TEMP);
DallasTemperature tempSensor(&oneWire);

int readAveraged(int pin) {
  long sum = 0;
  for (int i = 0; i < 16; i++) { sum += analogRead(pin); delay(10); }
  return sum / 16;
}

float readMoisturePercent() {
  int raw = readAveraged(PIN_MOISTURE);
  float pct = 100.0 * (MOISTURE_DRY - raw) / (float)(MOISTURE_DRY - MOISTURE_WET);
  return constrain(pct, 0.0, 100.0);
}

float readSoilTempC() {
  tempSensor.requestTemperatures();
  return tempSensor.getTempCByIndex(0);
}

// EC changes about 2% per degree C, so it is corrected to 25 C.
float readEcDsPerM(float tempC) {
  int raw = readAveraged(PIN_EC);
  float ec = raw * EC_SLOPE + EC_OFFSET;
  float compensation = 1.0 + 0.02 * (tempC - 25.0);
  return ec / compensation;
}

bool connectWifi() {
  WiFi.mode(WIFI_STA);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  for (int i = 0; i < 40 && WiFi.status() != WL_CONNECTED; i++) delay(500);
  return WiFi.status() == WL_CONNECTED;
}

bool sendReading(float moisture, float tempC, float ec) {
  HTTPClient http;
  http.begin(SERVER_URL);
  http.addHeader("Content-Type", "application/json");
  String body = String("{\"rowId\":\"") + ROW_ID + "\"," +
                "\"moisture\":" + String(moisture, 1) + "," +
                "\"tempC\":" + String(tempC, 1) + "," +
                "\"ec\":" + String(ec, 2) + "}";
  int code = http.POST(body);
  http.end();
  return code >= 200 && code < 300;
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  tempSensor.begin();

  float tempC = readSoilTempC();
  float moisture = readMoisturePercent();
  float ec = readEcDsPerM(tempC);
  Serial.printf("moisture %.1f %%, temp %.1f C, EC %.2f dS/m\n", moisture, tempC, ec);

  if (connectWifi()) {
    bool ok = sendReading(moisture, tempC, ec);
    Serial.println(ok ? "sent" : "send failed");
  } else {
    Serial.println("no Wi-Fi");
  }

  WiFi.disconnect(true);
  esp_sleep_enable_timer_wakeup((uint64_t)READ_INTERVAL_MIN * 60ULL * 1000000ULL);
  esp_deep_sleep_start();   // wakes up and runs setup() again
}

void loop() {
  // never reached: the board sleeps at the end of setup()
}
