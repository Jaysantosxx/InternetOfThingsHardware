require("dotenv").config();

function getInteger(name, defaultValue) {
  const value = process.env[name];
  if (value === undefined || value === "") {
    return defaultValue;
  }

  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) {
    throw new Error(`${name} precisa ser um número inteiro positivo.`);
  }
  return parsed;
}

const config = {
  http: {
    host: process.env.HTTP_HOST || "127.0.0.1",
    port: getInteger("PORT", 3000),
  },
  influx: {
    host: process.env.INFLUX_HOST || "localhost",
    database: process.env.INFLUX_DATABASE || "iot_db",
  },
  mqtt: {
    host: process.env.MQTT_HOST || "5d9740cce6554b3daa0598bf9d8201fa.s1.eu.hivemq.cloud",
    port: getInteger("MQTT_PORT", 8883),
    username: process.env.MQTT_USERNAME,
    password: process.env.MQTT_PASSWORD,
    temperatureTopic: process.env.MQTT_TOPIC_TEMPERATURE || "home/hall/temperature1",
    humidityTopic: process.env.MQTT_TOPIC_HUMIDITY || "home/hall/humidity1",
    device: process.env.IOT_DEVICE_NAME || "ESP32-WOKWI",
  },
  email: {
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASS,
    recipient: process.env.EMAIL_DESTINO,
  },
  alerts: {
    temperatureThreshold: Number(process.env.TEMPERATURE_THRESHOLD || 37),
    humidityThreshold: Number(process.env.HUMIDITY_THRESHOLD || 70),
  },
};

if (!Number.isFinite(config.alerts.temperatureThreshold) || !Number.isFinite(config.alerts.humidityThreshold)) {
  throw new Error("Os limites de alerta precisam ser números válidos.");
}

if (!config.mqtt.username || !config.mqtt.password) {
  throw new Error("Configure MQTT_USERNAME e MQTT_PASSWORD no arquivo .env.");
}

module.exports = config;