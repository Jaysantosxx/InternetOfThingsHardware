const config = require("./src/config");
const { createReadingsRepository } = require("./src/infrastructure/readings-repository");
const { createReadingsService } = require("./src/services/readings-service");
const { createHttpServer } = require("./src/http/app");
const { startMqttConsumer } = require("./src/mqtt/consumer");

async function start() {
  const repository = createReadingsRepository(config.influx);
  await repository.initialize();

  const readingsService = createReadingsService(repository);
  const httpServer = createHttpServer(readingsService);
  const mqttClient = startMqttConsumer({
    config,
    repository,
  });

  httpServer.listen(config.http.port, config.http.host, () => {
    console.log(`API HTTP disponível em http://${config.http.host}:${config.http.port}`);
  });

  const shutdown = () => {
    httpServer.close(() => {
      mqttClient.end(false, () => {
        console.log("Serviços encerrados.");
        process.exit(0);
      });
    });
  };

  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

start().catch((error) => {
  console.error("Falha ao iniciar o backend:", error.message);
  process.exitCode = 1;
});