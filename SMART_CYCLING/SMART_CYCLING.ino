#include <ESP8266WiFi.h>
#include <ESP8266HTTPClient.h>
#include <WiFiClient.h>

// --- 🛠️ CONFIGURATION ---
const char* WIFI_SSID = "PROTOTYPE";      // Your Wi-Fi network name
const char* WIFI_PASSWORD = "12345123456"; // Your Wi-Fi password
const char* SERVER_IP = "192.168.29.112";     // Your computer's IP address

const int SERVER_PORT = 5000;
const char* PLAYER_ID = "Player 1";
// --- END OF CONFIGURATION ---

String serverUrl;

// We still use the rpm variable, but now we'll set it manually.
int rpm = 0;

// Variables for controlling data sending frequency
unsigned long lastSendTime = 0;
const long sendInterval = 1000; // Send data every 1 second

// The hardware interrupt is no longer needed for this test.
// void IRAM_ATTR countPulse() { pulseCount++; }

void setup() {
  Serial.begin(115200);
  delay(10);
  Serial.println("\n--- Cycle Grand Prix Transmitter (MANUAL MODE) ---");
  Serial.println("Type an RPM value in the input box above and press Enter to send.");

  // Construct the full server URL
  serverUrl = "http://" + String(SERVER_IP) + ":" + String(SERVER_PORT) + "/update";
  Serial.println("Server URL: " + serverUrl);

  // --- HARDWARE LINES COMMENTED OUT ---
  // No need to set up sensor pins for manual mode.
  // pinMode(D2, INPUT_PULLUP);
  // attachInterrupt(digitalPinToInterrupt(D2), countPulse, FALLING);

  // Connect to your Wi-Fi network.
  connectToWiFi();
}

void loop() {
  // --- NEW LOGIC: Check for manual input from the Serial Monitor ---
  if (Serial.available() > 0) {
    // Read the incoming text until a newline character is received.
    String input = Serial.readStringUntil('\n');
    
    // Convert the text string to an integer number.
    rpm = input.toInt();
    
    Serial.print("==> Manual RPM set to: ");
    Serial.println(rpm);
  }

  // --- Timed Sending Logic (same as before) ---
  // This part sends the current 'rpm' value to the server every second.
  unsigned long currentTime = millis();
  if (WiFi.status() == WL_CONNECTED && currentTime - lastSendTime >= sendInterval) {
    lastSendTime = currentTime;
    sendDataToServer(rpm);
  }
}

// The connectToWiFi() and sendDataToServer() functions are exactly the same as before.
void connectToWiFi() {
  Serial.print("Connecting to WiFi: ");
  Serial.println(WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  int attempt = 0;
  while (WiFi.status() != WL_CONNECTED && attempt < 20) {
    delay(500);
    Serial.print(".");
    attempt++;
  }
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi connected!");
    Serial.print("IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ Failed to connect to WiFi.");
  }
}

void sendDataToServer(int currentRpm) {
  WiFiClient client;
  HTTPClient http;
  Serial.printf("Sending RPM=%d to server...\n", currentRpm);
  if (http.begin(client, serverUrl)) {
    http.addHeader("Content-Type", "application/x-www-form-urlencoded");
    String postData = "rpm=" + String(currentRpm) + "&player=" + String(PLAYER_ID);
    int httpCode = http.POST(postData);
    if (httpCode > 0) {
      Serial.printf("Server response code: %d\n", httpCode);
    } else {
      Serial.printf("HTTP POST failed, error: %s\n", http.errorToString(httpCode).c_str());
    }
    http.end();
  } else {
    Serial.println("❌ Could not connect to server!");
  }
}
