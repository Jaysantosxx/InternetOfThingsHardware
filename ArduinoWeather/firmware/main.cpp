#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <PubSubClient.h>
#include <DHT.h>

// ===== CONFIGURAÇÕES DHT =====
#define DHTPIN 4
#define DHTTYPE DHT22
DHT dht(DHTPIN, DHTTYPE);

// ===== BUZZER =====
#define BUZZER_PIN 15

// ===== WIFI =====
const char* ssid = "Wokwi-GUEST";
const char* password = "";

// ===== MQTT =====
const char* mqtt_server = "5d9740cce6554b3daa0598bf9d8201fa.s1.eu.hivemq.cloud";
const int mqtt_port = 8883;

const char* mqtt_user = "esp32";
const char* mqtt_pass = "Esp32@123";

const char* topic_temp = "home/hall/temperature1";
const char* topic_hum  = "home/hall/humidity1";

WiFiClientSecure espClient;
PubSubClient client(espClient);

// ===== WIFI =====
void setup_wifi() {
  WiFi.begin(ssid, password);
  Serial.print("Conectando ao WiFi");

  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }

  Serial.println("\nWiFi conectado!");
}

// ===== MQTT =====
void reconnect() {
  while (!client.connected()) {
    Serial.print("Conectando ao MQTT...");
    
    if (client.connect("ESP32_Publisher", mqtt_user, mqtt_pass)) {
      Serial.println("Conectado!");
    } else {
      Serial.print("Erro: ");
      Serial.println(client.state());
      delay(2000);
    }
  }
}

// ===== SETUP =====
void setup() {
  Serial.begin(115200);

  pinMode(BUZZER_PIN, OUTPUT);
  digitalWrite(BUZZER_PIN, LOW);

  dht.begin();
  setup_wifi();

  espClient.setInsecure(); 
  client.setServer(mqtt_server, mqtt_port);
}

// ===== LOOP =====
void loop() {
  if (!client.connected()) reconnect();
  client.loop();

  float temperatura = dht.readTemperature();
  float umidade = dht.readHumidity();

  if (isnan(temperatura) || isnan(umidade)) {
    Serial.println("Erro ao ler DHT22");
    return;
  }

  // ===== PUBLICA MQTT =====
  char msgTemp[10];
  char msgHum[10];

  dtostrf(temperatura, 1, 2, msgTemp);
  dtostrf(umidade, 1, 2, msgHum);

  client.publish(topic_temp, msgTemp);
  client.publish(topic_hum, msgHum);

  Serial.print("Temperatura: ");
  Serial.print(msgTemp);
  Serial.print(" °C | Umidade: ");
  Serial.print(msgHum);
  Serial.println(" %");

  // ===== BUZZER =====
  if (temperatura > 37.0 || umidade > 70.0) {
    digitalWrite(BUZZER_PIN, HIGH);
    Serial.println(" ALERTA: Buzzer ATIVADO!");
  } else {
    digitalWrite(BUZZER_PIN, LOW);
  }

  delay(3000);
}