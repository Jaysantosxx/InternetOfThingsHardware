const nodemailer = require("nodemailer");

function createEmailNotifier(config) {
  const configured = config.user && config.password && config.recipient;
  const transporter = configured
    ? nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: config.user,
          pass: config.password,
        },
      })
    : null;

  return {
    async sendAlert(temperature, humidity) {
      if (!transporter) {
        console.warn("Alerta detectado, mas o envio de e-mail não está configurado.");
        return;
      }

      await transporter.sendMail({
        from: config.user,
        to: config.recipient,
        subject: "Alerta ambiental - IoT",
        text: [
          "Alerta detectado!",
          "",
          `Temperatura: ${temperature} °C`,
          `Umidade: ${humidity} %`,
          `Horário: ${new Date().toLocaleString()}`,
        ].join("\n"),
      });
    },
  };
}

module.exports = { createEmailNotifier };