const mqtt = require("mqtt");
const { createEmailNotifier } = require("../services/email-notifier");

function startMqttConsumer({ config, repository }) {
  const { mqtt: mqttConfig } = config;
  const emailNotifier = createEmailNotifier(config.email);
  const client = mqtt.connect({
    host: mqttConfig.host,
    port: mqttConfig.port,
    protocol: "mqtts",
    username: mqttConfig.username,
    password: mqttConfig.password,
    reconnectPeriod: 5000,
  });

  let currentTemperature = null;
  let currentHumidity = null;

  client.on("connect", () => {
    console.log("Conectado ao broker MQTT.");
    client.subscribe(
      [mqttConfig.temperatureTopic, mqttConfig.humidityTopic],
      (error) => {
        if (error) {
          console.error("Falha ao assinar tópicos MQTT:", error.message);
          return;
        }
        console.log("Inscrito nos tópicos de temperatura e umidade.");
      },
    );
  });

  client.on("message", async (topic, message) => {
    const payload = message.toString().trim();
    const value = Number(payload);
    if (payload === "" || !Number.isFinite(value)) {
      console.warn("Payload MQTT inválido recebido.");
      return;
    }

    if (topic === mqttConfig.temperatureTopic) {
      currentTemperature = value;
      console.log(`Temperatura recebida: ${value} °C`);
    } else if (topic === mqttConfig.humidityTopic) {
      currentHumidity = value;
      console.log(`Umidade recebida: ${value} %`);
    } else {
      return;
    }

    if (currentTemperature === null || currentHumidity === null) {
      return;
    }

    const alert =
      currentTemperature > config.alerts.temperatureThreshold ||
      currentHumidity > config.alerts.humidityThreshold;

    try {
      await repository.saveReading({
        temperature: currentTemperature,
        humidity: currentHumidity,
        alert,
        device: mqttConfig.device,
      });
      console.log("Leitura salva no InfluxDB.");

      if (alert) {
        await emailNotifier.sendAlert(currentTemperature, currentHumidity);
      }
    } catch (error) {
      console.error("Falha ao processar leitura MQTT:", error.message);
    }
  });

  client.on("error", (error) => {
    console.error("Erro MQTT:", error.message);
  });

  return client;
}

module.exports = { startMqttConsumer };