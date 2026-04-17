const db = require('../config/dbConfig');
const Claim = require('../models/Claim');

// ─── Static lookup data ───────────────────────────────────────────────────────

const CLAIM_TYPES = ['Death', 'Disability', 'Critical Illness', 'Accidental'];
const CLAIM_STATUSES = [
  'Registered',
  'Pre Assessment',
  'Assessment',
  'Pending Requirement',
  'Requirement Received',
  'Decision Pending',
  'Approved',
  'Repudiated',
  'Paid',
  'Closed',
  'Withdrawn',
];
const CAUSE_OF_DEATH_OPTIONS = [
  'Natural Death',
  'Accidental Death',
  'Suicide',
  'COVID-19',
  'Critical Illness',
  'Homicide',
  'Unknown',
];
const RELATION_TYPES = [
  'Self',
  'Spouse',
  'Father',
  'Mother',
  'Son',
  'Daughter',
  'Brother',
  'Sister',
  'Guardian',
  'Other',
];
const DECISION_OPTIONS = ['Approved', 'Repudiated', 'Pending', 'Referred', 'Deferred', 'Partial Payout'];
const INTIMATION_MODES = ['Online', 'Branch', 'Phone', 'Email', 'Agent', 'Hospital'];
const DOCUMENT_STATUS_OPTIONS = ['Pending', 'Received', 'Waived', 'Not Applicable'];

async function getClaimTypes(req, res, next) {
  try {
    res.json(CLAIM_TYPES);
  } catch (err) {
    next(err);
  }
}

async function getClaimStatuses(req, res, next) {
  try {
    res.json(CLAIM_STATUSES);
  } catch (err) {
    next(err);
  }
}

async function getCauseOfDeathOptions(req, res, next) {
  try {
    res.json(CAUSE_OF_DEATH_OPTIONS);
  } catch (err) {
    next(err);
  }
}

async function getRelationTypes(req, res, next) {
  try {
    res.json(RELATION_TYPES);
  } catch (err) {
    next(err);
  }
}

async function getDecisionOptions(req, res, next) {
  try {
    res.json(DECISION_OPTIONS);
  } catch (err) {
    next(err);
  }
}

async function getIntimationModes(req, res, next) {
  try {
    res.json(INTIMATION_MODES);
  } catch (err) {
    next(err);
  }
}

async function getDocumentStatusOptions(req, res, next) {
  try {
    res.json(DOCUMENT_STATUS_OPTIONS);
  } catch (err) {
    next(err);
  }
}

async function getAppConfig(req, res, next) {
  try {
    res.json({
      claimTypes: CLAIM_TYPES,
      claimStatuses: CLAIM_STATUSES,
      causeOfDeathOptions: CAUSE_OF_DEATH_OPTIONS,
      relationTypes: RELATION_TYPES,
      decisionOptions: DECISION_OPTIONS,
      intimationModes: INTIMATION_MODES,
      documentStatusOptions: DOCUMENT_STATUS_OPTIONS,
    });
  } catch (err) {
    next(err);
  }
}

// ─── Dynamic DB lookups ───────────────────────────────────────────────────────

async function getBranchList(req, res, next) {
  try {
    const [rows] = await db.execute(
      'SELECT DISTINCT BRANCH_CODE, BRANCH_NAME FROM claims WHERE BRANCH_CODE IS NOT NULL ORDER BY BRANCH_NAME'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getZoneRegionList(req, res, next) {
  try {
    const [rows] = await db.execute(
      'SELECT DISTINCT ZONE, REGION FROM claims WHERE ZONE IS NOT NULL ORDER BY ZONE, REGION'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getClaimTypes,
  getClaimStatuses,
  getCauseOfDeathOptions,
  getRelationTypes,
  getDecisionOptions,
  getIntimationModes,
  getDocumentStatusOptions,
  getAppConfig,
  getBranchList,
  getZoneRegionList,
};
