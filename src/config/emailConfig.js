const nodemailer = require('nodemailer');
const Imap = require('imap');
const logger = require('./logConfig');

// ─── Nodemailer (SMTP outbound) ───────────────────────────────────────────────

const smtpTransporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_ID,
    pass: process.env.EMAIL_PASS,
  },
});

async function verifySmtp() {
  try {
    await smtpTransporter.verify();
    logger.info('SMTP transporter ready');
  } catch (err) {
    logger.warn(`SMTP transporter verification failed: ${err.message}`);
  }
}

// ─── IMAP (inbound email polling) ────────────────────────────────────────────

const EMAIL_ENABLED = process.env.EMAIL_ENABLED === 'true';

const imapConfig = {
  user: process.env.EMAIL_ID,
  password: process.env.EMAIL_PASS,
  host: process.env.EMAIL_HOST || 'imap.gmail.com',
  port: parseInt(process.env.EMAIL_PORT || '993', 10),
  tls: true,
  tlsOptions: { rejectUnauthorized: false },
  authTimeout: 10000,
  connTimeout: 15000,
};

function createImapConnection() {
  return new Imap(imapConfig);
}

// ─── Default send helper ──────────────────────────────────────────────────────

async function sendEmail({ to, subject, html, text, attachments = [] }) {
  if (!EMAIL_ENABLED && process.env.NODE_ENV !== 'production') {
    logger.info(`[EMAIL DISABLED] Would send to: ${to} | Subject: ${subject}`);
    return { skipped: true };
  }

  const mailOptions = {
    from: process.env.EMAIL_ID,
    to,
    subject,
    html,
    text,
    attachments,
  };

  try {
    const info = await smtpTransporter.sendMail(mailOptions);
    logger.info(`Email sent to ${to}: ${info.messageId}`);
    return info;
  } catch (err) {
    logger.error(`Failed to send email to ${to}: ${err.message}`);
    throw err;
  }
}

module.exports = {
  smtpTransporter,
  verifySmtp,
  createImapConnection,
  sendEmail,
  EMAIL_ENABLED,
  imapConfig,
};
