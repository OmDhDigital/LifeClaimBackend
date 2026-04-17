const Requirement = require('../models/Requirement');
const RequirementTable = require('../models/RequirementTable');
const ReqCommonDetails = require('../models/ReqCommonDetails');
const ReqRiderDetails = require('../models/ReqRiderDetails');
const ReqEmail = require('../models/ReqEmail');
const ReqLetter = require('../models/ReqLetter');
const RiderDetailsTable = require('../models/RiderDetailsTable');
const { sendEmailNotification } = require('./notificationService');
const logger = require('../config/logConfig');

// ─── Default requirement templates by claim type ──────────────────────────────
const REQUIREMENTS_BY_CLAIM_TYPE = {
  Death: [
    { name: 'Original Death Certificate', type: 'Mandatory' },
    { name: 'Claim Form (Part A)', type: 'Mandatory' },
    { name: 'Claim Form (Part B) — Medical Attendant Certificate', type: 'Mandatory' },
    { name: 'Claimant Identity Proof (Aadhar/PAN)', type: 'Mandatory' },
    { name: 'Claimant Address Proof', type: 'Mandatory' },
    { name: 'Cancelled Cheque / Bank Passbook', type: 'Mandatory' },
    { name: 'Original Policy Bond', type: 'Mandatory' },
    { name: 'Post Mortem Report', type: 'Conditional' },
    { name: 'FIR / Police Report', type: 'Conditional' },
    { name: 'Hospital Discharge Summary', type: 'Conditional' },
    { name: 'Treating Doctor Certificate', type: 'Conditional' },
  ],
  Disability: [
    { name: 'Disability Certificate from CMO', type: 'Mandatory' },
    { name: 'Claim Form (Part A)', type: 'Mandatory' },
    { name: 'Medical Records / Reports', type: 'Mandatory' },
    { name: 'Claimant Identity Proof', type: 'Mandatory' },
    { name: 'Cancelled Cheque', type: 'Mandatory' },
    { name: 'FIR / Accident Report', type: 'Conditional' },
  ],
  'Critical Illness': [
    { name: 'Diagnosis Report', type: 'Mandatory' },
    { name: 'Specialist Doctor Certificate', type: 'Mandatory' },
    { name: 'Hospital Records', type: 'Mandatory' },
    { name: 'Claim Form', type: 'Mandatory' },
    { name: 'Claimant Identity Proof', type: 'Mandatory' },
    { name: 'Cancelled Cheque', type: 'Mandatory' },
  ],
  Accidental: [
    { name: 'FIR / Accident Report', type: 'Mandatory' },
    { name: 'Post Mortem Report', type: 'Mandatory' },
    { name: 'Original Death Certificate', type: 'Mandatory' },
    { name: 'Claim Form', type: 'Mandatory' },
    { name: 'Claimant Identity Proof', type: 'Mandatory' },
    { name: 'Cancelled Cheque', type: 'Mandatory' },
    { name: 'Inquest Report', type: 'Conditional' },
  ],
};

// ─── Generate requirements for a claim ───────────────────────────────────────
async function generateRequirements(claimNumber, claimType, createdBy = 'system') {
  const template = REQUIREMENTS_BY_CLAIM_TYPE[claimType] || REQUIREMENTS_BY_CLAIM_TYPE.Death;

  // Header record
  const [header] = await Requirement.findOrCreate({
    where: { CLAIM_NUMBER: claimNumber },
    defaults: {
      CLAIM_NUMBER: claimNumber,
      REQUIREMENT_STATUS: 'Pending',
      REQUIREMENT_DATE: new Date(),
      REMARKS: `Auto-generated for ${claimType} claim`,
    },
  });

  // Check riders — add rider-specific requirements
  const riders = await RiderDetailsTable.findAll({ where: { CLAIM_NUMBER: claimNumber } });

  const rows = template.map((r) => ({
    CLAIM_NUMBER: claimNumber,
    REQUIREMENT_NAME: r.name,
    REQUIREMENT_TYPE: r.type,
    STATUS: 'Pending',
  }));

  // Upsert each requirement row
  const results = [];
  for (const row of rows) {
    const [record, created] = await RequirementTable.findOrCreate({
      where: { CLAIM_NUMBER: claimNumber, REQUIREMENT_NAME: row.REQUIREMENT_NAME },
      defaults: row,
    });
    results.push(record);
  }

  // Rider-specific requirements
  for (const rider of riders) {
    await ReqRiderDetails.findOrCreate({
      where: { CLAIM_NUMBER: claimNumber, RIDER_CODE: rider.RIDER_CODE },
      defaults: {
        CLAIM_NUMBER: claimNumber,
        RIDER_CODE: rider.RIDER_CODE,
        REQUIREMENT_NAME: `Rider documents for ${rider.RIDER_NAME || rider.RIDER_CODE}`,
        STATUS: 'Pending',
      },
    });
  }

  logger.info(`Requirements generated for ${claimNumber} (${claimType}): ${results.length} items`);
  return { header, items: results };
}

// ─── Get requirement summary ──────────────────────────────────────────────────
async function getRequirements(claimNumber) {
  const [header, items, riderReqs, emailHistory, letterHistory] = await Promise.all([
    Requirement.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    RequirementTable.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    ReqRiderDetails.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    ReqEmail.findAll({ where: { CLAIM_NUMBER: claimNumber }, order: [['SENT_DATE', 'DESC']] }),
    ReqLetter.findAll({ where: { CLAIM_NUMBER: claimNumber }, order: [['LETTER_DATE', 'DESC']] }),
  ]);

  const pending = items.filter((i) => i.STATUS === 'Pending').length;
  const received = items.filter((i) => i.STATUS === 'Received').length;

  return { header, items, riderReqs, emailHistory, letterHistory, summary: { total: items.length, pending, received } };
}

// ─── Update single requirement status ────────────────────────────────────────
async function updateRequirementStatus(requirementId, status, remarks) {
  const req = await RequirementTable.findByPk(requirementId);
  if (!req) throw Object.assign(new Error('Requirement not found'), { status: 404 });

  await req.update({
    STATUS: status,
    REMARKS: remarks || null,
    RECEIVED_DATE: status === 'Received' ? new Date() : req.RECEIVED_DATE,
  });

  // Recalculate header status
  const all = await RequirementTable.findAll({ where: { CLAIM_NUMBER: req.CLAIM_NUMBER } });
  const anyPending = all.some((r) => r.STATUS === 'Pending');

  await Requirement.update(
    { REQUIREMENT_STATUS: anyPending ? 'Pending' : 'Complete' },
    { where: { CLAIM_NUMBER: req.CLAIM_NUMBER } }
  );

  return req;
}

// ─── Bulk-receive requirements ────────────────────────────────────────────────
async function bulkReceiveRequirements(claimNumber, requirementIds) {
  await RequirementTable.update(
    { STATUS: 'Received', RECEIVED_DATE: new Date() },
    { where: { ID: requirementIds, CLAIM_NUMBER: claimNumber } }
  );

  const remaining = await RequirementTable.count({
    where: { CLAIM_NUMBER: claimNumber, STATUS: 'Pending' },
  });

  await Requirement.update(
    { REQUIREMENT_STATUS: remaining === 0 ? 'Complete' : 'Pending' },
    { where: { CLAIM_NUMBER: claimNumber } }
  );

  return { updated: requirementIds.length, pendingRemaining: remaining };
}

// ─── Add ad-hoc requirement ───────────────────────────────────────────────────
async function addRequirement(claimNumber, { requirementName, requirementType, remarks }) {
  const record = await RequirementTable.create({
    CLAIM_NUMBER: claimNumber,
    REQUIREMENT_NAME: requirementName,
    REQUIREMENT_TYPE: requirementType || 'Additional',
    STATUS: 'Pending',
    REMARKS: remarks || null,
  });

  // Ensure header exists
  await Requirement.findOrCreate({
    where: { CLAIM_NUMBER: claimNumber },
    defaults: {
      CLAIM_NUMBER: claimNumber,
      REQUIREMENT_STATUS: 'Pending',
      REQUIREMENT_DATE: new Date(),
    },
  });

  return record;
}

// ─── Record requirement letter ────────────────────────────────────────────────
async function recordRequirementLetter(claimNumber, { letterType, sentTo, remarks }) {
  return ReqLetter.create({
    CLAIM_NUMBER: claimNumber,
    LETTER_TYPE: letterType || 'Requirement Letter',
    LETTER_DATE: new Date(),
    SENT_TO: sentTo || null,
    STATUS: 'Sent',
    REMARKS: remarks || null,
  });
}

module.exports = {
  generateRequirements,
  getRequirements,
  updateRequirementStatus,
  bulkReceiveRequirements,
  addRequirement,
  recordRequirementLetter,
  REQUIREMENTS_BY_CLAIM_TYPE,
};
