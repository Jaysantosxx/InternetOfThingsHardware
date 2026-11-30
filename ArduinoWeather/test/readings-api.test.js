const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");
const { createHttpServer } = require("../src/http/app");
const { createReadingsService } = require("../src/services/readings-service");

const expectedReadings = [
  { temperature: 24.5, humidity: 55, alert: false, device: "ESP32-WOKWI" },
];
let server;
let baseUrl;
let queryArguments;

before(async () => {
  const repository = {
    async findReadings(arguments_) {
      queryArguments = arguments_;
      return expectedReadings;
    },
    async findLatestReading() {
      return expectedReadings[0];
    },
  };

  server = createHttpServer(createReadingsService(repository));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("returns recent readings and uses a default limit", async () => {
  const response = await fetch(`${baseUrl}/api/readings`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, { data: expectedReadings, count: 1 });
  assert.deepEqual(queryArguments, { limit: 100, from: null, to: null });
});

test("passes bounded history filters to the repository", async () => {
  const response = await fetch(
    `${baseUrl}/api/readings?limit=25&from=2026-01-01T00%3A00%3A00Z&to=2026-01-02T00%3A00%3A00Z`,
  );

  assert.equal(response.status, 200);
  assert.deepEqual(queryArguments, {
    limit: 25,
    from: "2026-01-01T00:00:00.000Z",
    to: "2026-01-02T00:00:00.000Z",
  });
});

test("rejects invalid limits and reversed date ranges", async () => {
  const invalidLimit = await fetch(`${baseUrl}/api/readings?limit=501`);
  assert.equal(invalidLimit.status, 400);

  const invalidDate = await fetch(`${baseUrl}/api/readings?from=not-a-date`);
  assert.equal(invalidDate.status, 400);

  const reversedRange = await fetch(
    `${baseUrl}/api/readings?from=2026-01-02T00%3A00%3A00Z&to=2026-01-01T00%3A00%3A00Z`,
  );
  assert.equal(reversedRange.status, 400);
});

test("returns the latest reading", async () => {
  const response = await fetch(`${baseUrl}/api/readings/latest`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.deepEqual(body, { data: expectedReadings[0] });
});