require('dotenv').config();
const { connect, getChannel, QUEUES } = require('../config/rabbitmqConfig');
const { sendEmail } = require('../config/emailConfig');
const logger = require('../config/logConfig');

const WORKER_CONCURRENCY = 1; // prefetch is already set to 1 in rabbitmqConfig

// ─── Email handler ────────────────────────────────────────────────────────────
async function handleEmailMessage(payload) {
  const { claimNumber, to, subject, body, template, templateData } = payload;

  if (!to) {
    logger.warn(`Email notification missing 'to' field — claim: ${claimNumber}`);
    return;
  }

  const html = buildEmailHtml(template, templateData, body);

  await sendEmail({ to, subject, html });
  logger.info(`[worker] Email sent → ${to} | claim: ${claimNumber} | subject: ${subject}`);
}

// ─── WhatsApp handler (stub — replace with real provider SDK) ─────────────────
async function handleWhatsAppMessage(payload) {
  const { claimNumber, to, templateName, templateParams, message } = payload;

  if (!to) {
    logger.warn(`WhatsApp notification missing 'to' — claim: ${claimNumber}`);
    return;
  }

  // TODO: integrate WhatsApp Business API / Gupshup / etc.
  logger.info(`[worker] WhatsApp stub → ${to} | claim: ${claimNumber} | template: ${templateName}`);
}

// ─── Email HTML builder ───────────────────────────────────────────────────────
function buildEmailHtml(template, data = {}, fallbackBody) {
  const templates = {
    claim_registered: `
      <p>Dear Claimant,</p>
      <p>Your claim has been registered successfully.</p>
      <p><strong>Claim Number:</strong> ${data.claimNumber || ''}</p>
      <p><strong>Policy Number:</strong> ${data.policyId || ''}</p>
      <p>Our team will reach out to you shortly.</p>
      <p>Regards,<br/>Claims Team</p>
    `,
    requirements_pending: `
      <p>Dear Claimant,</p>
      <p>The following documents are required to process your claim <strong>${data.claimNumber || ''}</strong>:</p>
      <ul>${(data.requirements || []).map((r) => `<li>${r}</li>`).join('')}</ul>
      <p>Please submit the above at the earliest.</p>
      <p>Regards,<br/>Claims Team</p>
    `,
    claim_decision: `
      <p>Dear Claimant,</p>
      <p>We wish to inform you that a decision has been taken on your claim <strong>${data.claimNumber || ''}</strong>.</p>
      <p><strong>Decision:</strong> ${data.decision || ''}</p>
      <p>Please contact us for further details.</p>
      <p>Regards,<br/>Claims Team</p>
    `,
    payment_processed: `
      <p>Dear ${data.payeeName || 'Claimant'},</p>
      <p>Payment of <strong>₹${data.amount || ''}</strong> has been processed for claim <strong>${data.claimNumber || ''}</strong>.</p>
      <p>Please allow 3–5 working days for credit to your account.</p>
      <p>Regards,<br/>Claims Team</p>
    `,
  };

  return templates[template] || `<p>${fallbackBody || 'No message body provided.'}</p>`;
}

// ─── Message dispatcher ───────────────────────────────────────────────────────
async function dispatch(msg, channel) {
  let payload;

  try {
    payload = JSON.parse(msg.content.toString());
  } catch (err) {
    logger.error(`[worker] Failed to parse message: ${err.message}`);
    channel.nack(msg, false, false); // discard malformed message
    return;
  }

  try {
    if (payload.type === 'email') {
      await handleEmailMessage(payload);
    } else if (payload.type === 'whatsapp') {
      await handleWhatsAppMessage(payload);
    } else {
      logger.warn(`[worker] Unknown notification type: ${payload.type}`);
    }
    channel.ack(msg);
  } catch (err) {
    logger.error(`[worker] Failed to process ${payload.type} notification: ${err.message}`);
    // Requeue once, then discard
    channel.nack(msg, false, msg.fields?.redelivered === false);
  }
}

// ─── Start worker ─────────────────────────────────────────────────────────────
async function startWorker() {
  logger.info('[worker] Notification worker starting...');

  await connect();
  const channel = getChannel();

  if (!channel) {
    logger.error('[worker] Could not get RabbitMQ channel — retrying in 10s');
    setTimeout(startWorker, 10000);
    return;
  }

  // Consume from both email and WhatsApp queues
  channel.consume(QUEUES.EMAIL, (msg) => {
    if (msg) dispatch(msg, channel);
  });

  channel.consume(QUEUES.WHATSAPP, (msg) => {
    if (msg) dispatch(msg, channel);
  });

  logger.info(`[worker] Listening on queues: ${QUEUES.EMAIL}, ${QUEUES.WHATSAPP}`);
}

startWorker().catch((err) => {
  logger.error(`[worker] Fatal startup error: ${err.message}`);
  process.exit(1);
});
