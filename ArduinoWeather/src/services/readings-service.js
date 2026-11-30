class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.statusCode = 400;
  }
}

function parseLimit(value) {
  if (value === null) {
    return 100;
  }

  if (!/^\d+$/.test(value)) {
    throw new ValidationError("O parâmetro limit precisa ser um número inteiro.");
  }

  const limit = Number(value);
  if (limit < 1 || limit > 500) {
    throw new ValidationError("O parâmetro limit precisa estar entre 1 e 500.");
  }
  return limit;
}

function parseDate(value, name) {
  if (value === null) {
    return null;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new ValidationError(`O parâmetro ${name} precisa ser uma data válida.`);
  }
  return date.toISOString();
}

function createReadingsService(repository) {
  return {
    async listReadings(searchParams) {
      const limit = parseLimit(searchParams.get("limit"));
      const from = parseDate(searchParams.get("from"), "from");
      const to = parseDate(searchParams.get("to"), "to");

      if (from && to && new Date(from) > new Date(to)) {
        throw new ValidationError("O parâmetro from não pode ser posterior a to.");
      }

      return repository.findReadings({ limit, from, to });
    },

    getLatestReading() {
      return repository.findLatestReading();
    },
  };
}

module.exports = { createReadingsService, ValidationError };