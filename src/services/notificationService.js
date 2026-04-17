const { publishToExchange, publishMessage, QUEUES, EXCHANGES, getChannel } = require('../config/rabbitmqConfig');
const logger = require('../config/logConfig');

// ─── Payload builders ─────────────────────────────────────────────────────────

function buildEmailPayload({ claimNumber, to, subject, body, template, templateData }) {
  return {
    type: 'email',
    claimNumber,
    to,
    subject,
    body: body || null,
    template: template || null,
    templateData: templateData || {},
    sentAt: new Date().toISOString(),
  };
}

function buildWhatsAppPayload({ claimNumber, to, message, templateName, templateParams }) {
  return {
    type: 'whatsapp',
    claimNumber,
    to,
    message: message || null,
    templateName: templateName || null,
    templateParams: templateParams || [],
    sentAt: new Date().toISOString(),
  };
}

// ─── Publish functions ────────────────────────────────────────────────────────

function sendEmailNotification(payload) {
  const msg = buildEmailPayload(payload);
  const ok = publishToExchange(EXCHANGES.NOTIFICATIONS, 'email', msg);
  if (ok) {
    logger.info(`Email notification queued for claim ${payload.claimNumber} → ${payload.to}`);
  } else {
    logger.warn(`Email notification could not be queued (broker unavailable) for claim ${payload.claimNumber}`);
  }
  return ok;
}

function sendWhatsAppNotification(payload) {
  const msg = buildWhatsAppPayload(payload);
  const ok = publishToExchange(EXCHANGES.NOTIFICATIONS, 'whatsapp', msg);
  if (ok) {
    logger.info(`WhatsApp notification queued for claim ${payload.claimNumber} → ${payload.to}`);
  } else {
    logger.warn(`WhatsApp notification could not be queued for claim ${payload.claimNumber}`);
  }
  return ok;
}

function sendNotification(type, payload) {
  if (type === 'email') return sendEmailNotification(payload);
  if (type === 'whatsapp') return sendWhatsAppNotification(payload);
  logger.warn(`Unknown notification type: ${type}`);
  return false;
}

// ─── Domain notification helpers ─────────────────────────────────────────────

function notifyClaimRegistered({ claimNumber, policyId, claimantEmail, claimantMobile }) {
  sendEmailNotification({
    claimNumber,
    to: claimantEmail,
    subject: `Claim Registered: ${claimNumber}`,
    template: 'claim_registered',
    templateData: { claimNumber, policyId },
  });

  if (claimantMobile) {
    sendWhatsAppNotification({
      claimNumber,
      to: claimantMobile,
      templateName: 'claim_registered',
      templateParams: [claimNumber, policyId],
    });
  }
}

function notifyRequirementPending({ claimNumber, policyId, claimantEmail, claimantMobile, requirements }) {
  sendEmailNotification({
    claimNumber,
    to: claimantEmail,
    subject: `Requirements Pending for Claim: ${claimNumber}`,
    template: 'requirements_pending',
    templateData: { claimNumber, policyId, requirements },
  });

  if (claimantMobile) {
    sendWhatsAppNotification({
      claimNumber,
      to: claimantMobile,
      templateName: 'requirements_pending',
      templateParams: [claimNumber],
    });
  }
}

function notifyDecision({ claimNumber, policyId, decision, claimantEmail, claimantMobile }) {
  sendEmailNotification({
    claimNumber,
    to: claimantEmail,
    subject: `Decision on Claim ${claimNumber}: ${decision}`,
    template: 'claim_decision',
    templateData: { claimNumber, policyId, decision },
  });

  if (claimantMobile) {
    sendWhatsAppNotification({
      claimNumber,
      to: claimantMobile,
      templateName: 'claim_decision',
      templateParams: [claimNumber, decision],
    });
  }
}

function notifyPaymentProcessed({ claimNumber, policyId, amount, payeeName, claimantEmail, claimantMobile }) {
  sendEmailNotification({
    claimNumber,
    to: claimantEmail,
    subject: `Payment Processed for Claim ${claimNumber}`,
    template: 'payment_processed',
    templateData: { claimNumber, policyId, amount, payeeName },
  });

  if (claimantMobile) {
    sendWhatsAppNotification({
      claimNumber,
      to: claimantMobile,
      templateName: 'payment_processed',
      templateParams: [claimNumber, String(amount)],
    });
  }
}

module.exports = {
  sendEmailNotification,
  sendWhatsAppNotification,
  sendNotification,
  notifyClaimRegistered,
  notifyRequirementPending,
  notifyDecision,
  notifyPaymentProcessed,
};
