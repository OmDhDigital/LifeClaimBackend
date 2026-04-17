const amqp = require('amqplib');
const logger = require('./logConfig');

const RABBITMQ_URL = process.env.RABBITMQ_URL || 'amqp://guest:guest@localhost:5672';
const RECONNECT_DELAY_MS = 5000;
const MAX_RECONNECT_ATTEMPTS = 10;

let connection = null;
let channel = null;
let reconnectAttempts = 0;
let reconnecting = false;

const QUEUES = {
  NOTIFICATIONS: 'notifications',
  EMAIL: 'email_notifications',
  WHATSAPP: 'whatsapp_notifications',
};

const EXCHANGES = {
  NOTIFICATIONS: 'notifications_exchange',
};

async function connect() {
  try {
    connection = await amqp.connect(RABBITMQ_URL);
    channel = await connection.createChannel();

    reconnectAttempts = 0;
    reconnecting = false;

    await channel.assertExchange(EXCHANGES.NOTIFICATIONS, 'direct', { durable: true });
    await channel.assertQueue(QUEUES.NOTIFICATIONS, { durable: true });
    await channel.assertQueue(QUEUES.EMAIL, { durable: true });
    await channel.assertQueue(QUEUES.WHATSAPP, { durable: true });

    await channel.bindQueue(QUEUES.EMAIL, EXCHANGES.NOTIFICATIONS, 'email');
    await channel.bindQueue(QUEUES.WHATSAPP, EXCHANGES.NOTIFICATIONS, 'whatsapp');

    channel.prefetch(1);

    logger.info('RabbitMQ connected and channels/queues initialized');

    connection.on('error', (err) => {
      logger.error('RabbitMQ connection error:', err.message);
      scheduleReconnect();
    });

    connection.on('close', () => {
      logger.warn('RabbitMQ connection closed');
      scheduleReconnect();
    });

    return channel;
  } catch (err) {
    logger.error(`RabbitMQ connect failed (attempt ${reconnectAttempts + 1}):`, err.message);
    scheduleReconnect();
    return null;
  }
}

function scheduleReconnect() {
  if (reconnecting) return;
  if (reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
    logger.error('RabbitMQ max reconnect attempts reached. Giving up.');
    return;
  }

  reconnecting = true;
  reconnectAttempts++;

  logger.info(`RabbitMQ reconnecting in ${RECONNECT_DELAY_MS}ms (attempt ${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);

  setTimeout(async () => {
    reconnecting = false;
    await connect();
  }, RECONNECT_DELAY_MS);
}

function getChannel() {
  return channel;
}

function publishMessage(queue, payload) {
  const ch = getChannel();
  if (!ch) {
    logger.warn(`RabbitMQ channel unavailable — dropped message to queue: ${queue}`);
    return false;
  }
  try {
    ch.sendToQueue(queue, Buffer.from(JSON.stringify(payload)), { persistent: true });
    return true;
  } catch (err) {
    logger.error(`Failed to publish to queue ${queue}:`, err.message);
    return false;
  }
}

function publishToExchange(exchange, routingKey, payload) {
  const ch = getChannel();
  if (!ch) {
    logger.warn(`RabbitMQ channel unavailable — dropped message to exchange: ${exchange}/${routingKey}`);
    return false;
  }
  try {
    ch.publish(exchange, routingKey, Buffer.from(JSON.stringify(payload)), { persistent: true });
    return true;
  } catch (err) {
    logger.error(`Failed to publish to exchange ${exchange}:`, err.message);
    return false;
  }
}

module.exports = {
  connect,
  getChannel,
  publishMessage,
  publishToExchange,
  QUEUES,
  EXCHANGES,
};
