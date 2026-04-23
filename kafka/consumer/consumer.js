const { Kafka } = require("kafkajs");
const axios = require("axios");

const broker = process.env.KAFKA_BROKER || "kafka:9092";
const topic = process.env.TOPIC || "cache-invalidation";
const endpoints = (process.env.EDGE_ENDPOINTS || "")
  .split(",")
  .map(s => s.trim())
  .filter(Boolean);

const kafka = new Kafka({ brokers: [broker] });
const consumer = kafka.consumer({ groupId: "cache-invalidation-group" });

(async () => {
  console.log("Using endpoints:", endpoints);
  await consumer.connect();
  await consumer.subscribe({ topic, fromBeginning: false });

  await consumer.run({
    eachMessage: async ({ message }) => {
      const evt = JSON.parse(message.value.toString());
      console.log("Invalidation event:", evt);

      for (const ep of endpoints) {
        const url = `${ep}${evt.path}?purge_ts=${Date.now()}`;
        try {
          await axios.get(url, { timeout: 5000 });
          console.log("Refreshed:", url);
        } catch (e) {
          console.log("Refresh failed:", url, e.message);
        }
      }
    }
  });
})();
