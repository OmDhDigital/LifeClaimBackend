const Imap = require('imap');
const { simpleParser } = require('mailparser');
const { createImapConnection, EMAIL_ENABLED } = require('../config/emailConfig');
const ReqEmail = require('../models/ReqEmail');
const Claim = require('../models/Claim');
const logger = require('../config/logConfig');

// Claim number pattern: LC followed by 2-digit year and 6-digit sequence
const CLAIM_NUMBER_REGEX = /\bLC\d{2}\d{6}\b/i;

let imapConnection = null;
let pollingTimer = null;
const POLL_INTERVAL_MS = 2 * 60 * 1000; // every 2 minutes

// ─── Parse a raw email buffer into structured data ────────────────────────────
async function parseEmail(rawBuffer) {
  const parsed = await simpleParser(rawBuffer);

  const text = parsed.text || parsed.html || '';
  const subject = parsed.subject || '';

  // Extract claim number from subject first, then body
  const claimMatch = subject.match(CLAIM_NUMBER_REGEX) || text.match(CLAIM_NUMBER_REGEX);
  const claimNumber = claimMatch ? claimMatch[0].toUpperCase() : null;

  return {
    messageId: parsed.messageId,
    from: parsed.from?.text || null,
    to: parsed.to?.text || null,
    subject,
    textBody: parsed.text || null,
    htmlBody: parsed.html || null,
    date: parsed.date || new Date(),
    claimNumber,
    attachments: (parsed.attachments || []).map((a) => ({
      filename: a.filename,
      contentType: a.contentType,
      size: a.size,
    })),
  };
}

// ─── Store parsed email against claim ────────────────────────────────────────
async function routeEmailToClaim(parsedEmail) {
  if (!parsedEmail.claimNumber) {
    logger.warn(`Inbound email has no claim number in subject/body — from: ${parsedEmail.from}`);
    return null;
  }

  const claim = await Claim.findOne({ where: { CLAIM_NUMBER: parsedEmail.claimNumber } });
  if (!claim) {
    logger.warn(`Inbound email references unknown claim: ${parsedEmail.claimNumber}`);
    return null;
  }

  const record = await ReqEmail.create({
    CLAIM_NUMBER: parsedEmail.claimNumber,
    EMAIL_SUBJECT: parsedEmail.subject,
    EMAIL_BODY: parsedEmail.textBody || parsedEmail.htmlBody || null,
    SENT_TO: parsedEmail.to || null,
    SENT_DATE: parsedEmail.date,
    STATUS: 'Received',
  });

  logger.info(`Inbound email stored for claim ${parsedEmail.claimNumber}: "${parsedEmail.subject}"`);
  return record;
}

// ─── Process a single unseen message ─────────────────────────────────────────
async function processMessage(imap, seqno, attrs) {
  return new Promise((resolve) => {
    const fetch = imap.fetch(attrs.uid, { bodies: '' });

    fetch.on('message', (msg) => {
      const chunks = [];

      msg.on('body', (stream) => {
        stream.on('data', (chunk) => chunks.push(chunk));
        stream.once('end', async () => {
          try {
            const raw = Buffer.concat(chunks);
            const parsed = await parseEmail(raw);
            const record = await routeEmailToClaim(parsed);

            // Mark as seen
            imap.addFlags(attrs.uid, ['\\Seen'], (err) => {
              if (err) logger.warn(`Could not mark email ${attrs.uid} as seen: ${err.message}`);
            });

            resolve(record);
          } catch (err) {
            logger.error(`Error processing email seqno ${seqno}: ${err.message}`);
            resolve(null);
          }
        });
      });
    });

    fetch.once('error', (err) => {
      logger.error(`Fetch error seqno ${seqno}: ${err.message}`);
      resolve(null);
    });
  });
}

// ─── Poll INBOX for unseen messages ──────────────────────────────────────────
function pollInbox(imap) {
  imap.openBox('INBOX', false, (err, box) => {
    if (err) {
      logger.error(`IMAP openBox error: ${err.message}`);
      return;
    }

    imap.search(['UNSEEN'], async (searchErr, uids) => {
      if (searchErr) {
        logger.error(`IMAP search error: ${searchErr.message}`);
        return;
      }

      if (!uids || uids.length === 0) {
        logger.info('IMAP: no new messages');
        return;
      }

      logger.info(`IMAP: processing ${uids.length} new message(s)`);

      for (const uid of uids) {
        await processMessage(imap, uid, { uid });
      }
    });
  });
}

// ─── Start IMAP polling service ───────────────────────────────────────────────
function startPolling() {
  if (!EMAIL_ENABLED) {
    logger.info('IMAP polling disabled (EMAIL_ENABLED=false)');
    return;
  }

  if (imapConnection) {
    logger.warn('IMAP polling already running');
    return;
  }

  function connect() {
    imapConnection = createImapConnection();

    imapConnection.once('ready', () => {
      logger.info('IMAP connection ready — starting poll');
      pollInbox(imapConnection);

      pollingTimer = setInterval(() => {
        if (imapConnection && imapConnection.state === 'authenticated') {
          pollInbox(imapConnection);
        }
      }, POLL_INTERVAL_MS);
    });

    imapConnection.once('error', (err) => {
      logger.error(`IMAP connection error: ${err.message}`);
      stopPolling();
      setTimeout(connect, 30000); // retry after 30s
    });

    imapConnection.once('end', () => {
      logger.warn('IMAP connection ended');
      imapConnection = null;
    });

    imapConnection.connect();
  }

  connect();
}

// ─── Stop IMAP polling ────────────────────────────────────────────────────────
function stopPolling() {
  if (pollingTimer) {
    clearInterval(pollingTimer);
    pollingTimer = null;
  }
  if (imapConnection) {
    try { imapConnection.end(); } catch (_) {}
    imapConnection = null;
  }
  logger.info('IMAP polling stopped');
}

module.exports = {
  parseEmail,
  routeEmailToClaim,
  startPolling,
  stopPolling,
};
