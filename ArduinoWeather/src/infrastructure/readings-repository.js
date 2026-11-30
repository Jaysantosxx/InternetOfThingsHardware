const Influx = require("influx");

const MEASUREMENT = "environment_data";

function createReadingsRepository(config) {
  const influx = new Influx.InfluxDB({
    host: config.host,
    database: config.database,
    schema: [
      {
        measurement: MEASUREMENT,
        fields: {
          temperature: Influx.FieldType.FLOAT,
          humidity: Influx.FieldType.FLOAT,
          alert: Influx.FieldType.BOOLEAN,
        },
        tags: ["device"],
      },
    ],
  });

  return {
    async initialize() {
      const databases = await influx.getDatabaseNames();
      if (!databases.includes(config.database)) {
        await influx.createDatabase(config.database);
      }
    },

    async saveReading(reading) {
      await influx.writePoints([
        {
          measurement: MEASUREMENT,
          tags: { device: reading.device },
          fields: {
            temperature: reading.temperature,
            humidity: reading.humidity,
            alert: reading.alert,
          },
        },
      ]);
    },

    async findReadings({ limit, from, to }) {
      const conditions = [];
      if (from) {
        conditions.push(`time >= '${from}'`);
      }
      if (to) {
        conditions.push(`time <= '${to}'`);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";
      return influx.query(
        `SELECT * FROM ${MEASUREMENT} ${where} ORDER BY time DESC LIMIT ${limit}`,
      );
    },

    async findLatestReading() {
      const readings = await influx.query(
        `SELECT * FROM ${MEASUREMENT} ORDER BY time DESC LIMIT 1`,
      );
      return readings[0] || null;
    },
  };
}

module.exports = { createReadingsRepository };