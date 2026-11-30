<div align="center">

#  ArduinoWeather

### Do sensor à API: monitoramento ambiental em tempo real com IoT

Um projeto ponta a ponta que conecta **ESP32 + DHT22**, **MQTT** e um backend em **Node.js** para registrar temperatura e umidade, consultar o histórico e sinalizar condições fora dos limites definidos.

<br />

![Node.js](https://img.shields.io/badge/Node.js-backend-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![C++](https://img.shields.io/badge/C++-firmware-00599C?style=for-the-badge&logo=cplusplus&logoColor=white)
![MQTT](https://img.shields.io/badge/MQTT-mensageria-660066?style=for-the-badge)
![InfluxDB](https://img.shields.io/badge/InfluxDB-séries_temporais-22ADF6?style=for-the-badge&logo=influxdb&logoColor=white)

</div>

---

##  Visão geral

O ArduinoWeather coleta dados de um sensor **DHT22** conectado a um **ESP32** e os publica em tópicos MQTT. Um serviço Node.js recebe as mensagens, armazena as leituras no InfluxDB e disponibiliza uma API HTTP para consultar os dados. Quando os valores ultrapassam os limites configurados, o sistema pode enviar um alerta por e-mail; no firmware, um buzzer também sinaliza a condição.

##  Como funciona

<img width="1191" height="244" alt="image" src="https://github.com/user-attachments/assets/9d64867b-c11c-4add-bb7b-8ee960694446" />

## Destaques

:pushpin: **Aquisição de dados:** temperatura e umidade lidas pelo DHT22 e publicadas via MQTT.

:pushpin: **Persistência temporal:** leituras armazenadas no InfluxDB com identificação do dispositivo.

:pushpin:**API REST:** consulta da leitura mais recente ou do histórico, com limite e intervalo de datas.

:pushpin: **Alertas configuráveis:** envio opcional de e-mail e acionamento local do buzzer no ESP32.

:pushpin: **Validação e testes:** parâmetros da API validados e testes automatizados com o test runner nativo do Node.js.

:pushpin: **Simulação:** diagrama do circuito ESP32, DHT22 e buzzer disponível para o projeto no Wokwi.

## Stack Tecnológica

<div align="center">

Hardware & Firmware  
![ESP32](https://img.shields.io/badge/ESP32-Microcontroller-E7352C?style=for-the-badge&logo=espressif&logoColor=white)
![C++](https://img.shields.io/badge/C++-Firmware-00599C?style=for-the-badge&logo=c%2B%2B&logoColor=white)
![Arduino](https://img.shields.io/badge/Arduino-Framework-00979D?style=for-the-badge&logo=arduino&logoColor=white)
![DHT22](https://img.shields.io/badge/DHT22-Sensor_Temp%2FUmidade-blueviolet?style=for-the-badge)

Conectividade & Mensageria

![MQTT](https://img.shields.io/badge/MQTT-Protocolo_Pub%2FSub-660066?style=for-the-badge&logo=mqtt&logoColor=white)

Backend, Dados & Alertas

![Node.js](https://img.shields.io/badge/Node.js-Backend_%2F_HTTP-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![InfluxDB](https://img.shields.io/badge/InfluxDB-Time_Series_DB-22ADF6?style=for-the-badge&logo=influxdb&logoColor=white)
![Nodemailer](https://img.shields.io/badge/Nodemailer-Notificações_Email-0288D1?style=for-the-badge&logo=nodedotjs&logoColor=white)

Qualidade & Simulação

![node:test](https://img.shields.io/badge/node:test-Testes_Nativos-59666C?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Wokwi](https://img.shields.io/badge/Wokwi-Simulador_IoT-orange?style=for-the-badge)

</div>

##  Executar o backend

### Pré-requisitos

:black_nib: Node.js 18 ou superior

:black_nib: InfluxDB acessível pelo backend

:black_nib: Broker MQTT acessível e credenciais válidas

### Configuração

No diretório `ArduinoWeather`:

```powershell
npm install
Copy-Item .env.example .env
```

Edite o `.env` com as credenciais MQTT. Para habilitar notificações, configure também `EMAIL_USER`, `EMAIL_PASS` e `EMAIL_DESTINO`. Ajuste `INFLUX_HOST` e `INFLUX_DATABASE` conforme sua instalação do InfluxDB.

Inicie o serviço:

```powershell
npm start
```

A API fica disponível por padrão em `http://127.0.0.1:3000`. O backend cria o banco de dados configurado caso ele ainda não exista. Para permitir acesso a partir de outros dispositivos, defina `HTTP_HOST=0.0.0.0`.

### Variáveis úteis

| Variável | Finalidade | Padrão |
| --- | --- | --- |
| `PORT` | Porta da API | `3000` |
| `HTTP_HOST` | Interface de rede da API | `127.0.0.1` |
| `INFLUX_HOST` | Host do InfluxDB | `localhost` |
| `INFLUX_DATABASE` | Banco de dados | `iot_db` |
| `MQTT_HOST` / `MQTT_PORT` | Broker MQTT | definidos em `.env.example` |
| `MQTT_USERNAME` / `MQTT_PASSWORD` | Acesso ao broker | obrigatório |
| `TEMPERATURE_THRESHOLD` | Limite de temperatura para alerta | `37` °C |
| `HUMIDITY_THRESHOLD` | Limite de umidade para alerta | `70` % |

> **Atenção antes de publicar:** mantenha credenciais fora do Git. Revise as configurações do firmware em `firmware/main.cpp` e use credenciais próprias, nunca dados de acesso reais em um repositório público.

##  API

| Método | Endpoint | Descrição |
| --- | --- | --- |
| `GET` | `/api/readings/latest` | Retorna a leitura mais recente; `data` será `null` se ainda não houver leituras. |
| `GET` | `/api/readings` | Retorna o histórico mais recente, por padrão até 100 registros. |
| `GET` | `/api/readings?limit=25` | Limita o resultado a um valor entre 1 e 500. |
| `GET` | `/api/readings?from=2026-01-01T00:00:00Z&to=2026-01-02T00:00:00Z` | Filtra o histórico por intervalo de datas ISO 8601. |

Exemplo:

```bash
curl "http://127.0.0.1:3000/api/readings/latest"
curl "http://127.0.0.1:3000/api/readings?limit=25"
```

As consultas do histórico são ordenadas da leitura mais recente para a mais antiga. Os limites de data são inclusivos. Parâmetros inválidos retornam `400`; rotas inexistentes retornam `404`.

##  Testes

Execute os testes automatizados do backend:

```powershell
npm test
```

##  Estrutura do projeto

```text
ArduinoWeather/
├── firmware/
│   ├── diagram.json       # Circuito ESP32, DHT22 e buzzer
│   ├── main.cpp           # Firmware e publicação MQTT
│   └── platformio.ini     # Configuração do PlatformIO
├── src/
│   ├── http/              # API e respostas HTTP
│   ├── infrastructure/    # Persistência no InfluxDB
│   ├── mqtt/              # Consumo de mensagens MQTT
│   └── services/          # Regras de consulta e alertas
├── test/                  # Testes da API
├── .env.example           # Modelo de configuração local
└── server.js              # Inicialização dos serviços
```
<div align="center">

Desenvolvido com foco em Hardware e Engenharia de Internet das Coisas por **Jayana Keyla dos Santos**   
[GitHub](https://github.com/Jaysantosxx)

</div>
