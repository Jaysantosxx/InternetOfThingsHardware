const http = require("node:http");
const { ValidationError } = require("../services/readings-service");

function sendJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
  });
  response.end(JSON.stringify(payload));
}

function createHttpServer(readingsService) {
  return http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");
    const isReadingsRoute =
      url.pathname === "/api/readings" || url.pathname === "/api/readings/latest";

    if (!isReadingsRoute) {
      sendJson(response, 404, { error: "Rota não encontrada." });
      return;
    }

    if (request.method !== "GET") {
      response.setHeader("Allow", "GET");
      sendJson(response, 405, { error: "Método não permitido." });
      return;
    }

    try {
      if (url.pathname === "/api/readings/latest") {
        const reading = await readingsService.getLatestReading();
        sendJson(response, 200, { data: reading });
        return;
      }

      const readings = await readingsService.listReadings(url.searchParams);
      sendJson(response, 200, { data: readings, count: readings.length });
    } catch (error) {
      if (error instanceof ValidationError) {
        sendJson(response, error.statusCode, { error: error.message });
        return;
      }

      console.error("Falha ao consultar leituras:", error.message);
      sendJson(response, 500, { error: "Não foi possível consultar as leituras." });
    }
  });
}

module.exports = { createHttpServer };