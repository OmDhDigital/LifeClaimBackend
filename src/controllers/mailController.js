const { sendEmail } = require('../config/emailConfig');
const ReqEmail = require('../models/ReqEmail');
const SmsScript = require('../models/SmsScript');
const logger = require('../config/logConfig');

async function sendRequirementEmail(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { to, subject, body, requirements = [] } = req.body;

    if (!to || !subject) {
      return res.status(400).json({ message: 'to and subject are required' });
    }

    const requirementList = requirements.length
      ? `<ul>${requirements.map((r) => `<li>${r}</li>`).join('')}</ul>`
      : '';

    const html = `
      <div>
        <p>Dear Claimant,</p>
        <p>${body || 'Please find the list of pending requirements for your claim.'}</p>
        ${requirementList}
        <p>Claim Reference: <strong>${claimNumber}</strong></p>
        <p>Regards,<br/>Claims Team</p>
      </div>
    `;

    await sendEmail({ to, subject, html });

    const record = await ReqEmail.create({
      CLAIM_NUMBER: claimNumber,
      EMAIL_SUBJECT: subject,
      EMAIL_BODY: body || null,
      SENT_TO: to,
      SENT_DATE: new Date(),
      STATUS: 'Sent',
    });

    res.status(201).json({ message: 'Email sent', record });
  } catch (err) {
    logger.error(`sendRequirementEmail failed for ${req.params.claimNumber}: ${err.message}`);
    next(err);
  }
}

async function getEmailHistory(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const emails = await ReqEmail.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['SENT_DATE', 'DESC']],
    });
    res.json(emails);
  } catch (err) {
    next(err);
  }
}

async function getSmsHistory(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const sms = await SmsScript.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['SMS_DATE', 'DESC']],
    });
    res.json(sms);
  } catch (err) {
    next(err);
  }
}

async function saveSmsScript(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { smsType, smsText, sentTo } = req.body;

    const record = await SmsScript.create({
      CLAIM_NUMBER: claimNumber,
      SMS_TYPE: smsType || null,
      SMS_TEXT: smsText,
      SMS_DATE: new Date(),
      SENT_TO: sentTo || null,
      STATUS: 'Pending',
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

module.exports = { sendRequirementEmail, getEmailHistory, getSmsHistory, saveSmsScript };
