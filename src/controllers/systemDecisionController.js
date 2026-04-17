const sequelize = require('../config/sequelize');
const DecisionSystem = require('../models/DecisionSystem');
const DecisionAccessor = require('../models/DecisionAccessor');
const DecisionVerificationAndSummary = require('../models/DecisionVerificationAndSummary');
const Claim = require('../models/Claim');
const StatusHistory = require('../models/StatusHistory');
const logger = require('../config/logConfig');

async function getSystemDecision(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const [system, accessor, verification] = await Promise.all([
      DecisionSystem.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
      DecisionAccessor.findAll({ where: { CLAIM_NUMBER: claimNumber }, order: [['DECISION_DATE', 'DESC']] }),
      DecisionVerificationAndSummary.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    ]);
    res.json({ system, accessor, verification });
  } catch (err) {
    next(err);
  }
}

async function saveSystemDecision(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { systemDecision, systemRemarks } = req.body;

    const existing = await DecisionSystem.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update({
        SYSTEM_DECISION: systemDecision,
        SYSTEM_REMARKS: systemRemarks || null,
        GENERATED_DATE: new Date(),
      });
      return res.json(existing);
    }

    const record = await DecisionSystem.create({
      CLAIM_NUMBER: claimNumber,
      SYSTEM_DECISION: systemDecision,
      SYSTEM_REMARKS: systemRemarks || null,
      GENERATED_DATE: new Date(),
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function saveAccessorDecision(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { claimNumber } = req.params;
    const { decision, decisionReason, repudiationReason, remarks } = req.body;
    const decisionBy = req.user?.username || 'system';

    const record = await DecisionAccessor.create(
      {
        CLAIM_NUMBER: claimNumber,
        DECISION: decision,
        DECISION_REASON: decisionReason || null,
        REPUDIATION_REASON: repudiationReason || null,
        REMARKS: remarks || null,
        DECISION_DATE: new Date(),
        DECISION_BY: decisionBy,
      },
      { transaction: t }
    );

    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });

    await claim.update(
      { STATUS: `Accessor Decision: ${decision}`, MODIFIED_BY: decisionBy, MODIFIED_AT: new Date() },
      { transaction: t }
    );

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: claim.POLICY_ID,
        STATUS: `Accessor Decision: ${decision}`,
        DECISION: decision,
        REMARKS: remarks || null,
        MODIFIED_BY: decisionBy,
        MODIFIED_ON: new Date(),
        CREATED_BY: decisionBy,
        CREATED_ON: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    logger.info(`Accessor decision saved for ${claimNumber}: ${decision} by ${decisionBy}`);
    res.status(201).json(record);
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function saveVerificationDecision(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { claimNumber } = req.params;
    const { verifierDecision, verifierRemarks, summaryRemarks } = req.body;
    const verifiedBy = req.user?.username || 'system';

    const existing = await DecisionVerificationAndSummary.findOne({
      where: { CLAIM_NUMBER: claimNumber },
      transaction: t,
    });

    let record;
    if (existing) {
      await existing.update(
        {
          VERIFIER_DECISION: verifierDecision,
          VERIFIER_REMARKS: verifierRemarks || null,
          SUMMARY_REMARKS: summaryRemarks || null,
          VERIFICATION_DATE: new Date(),
          VERIFIED_BY: verifiedBy,
        },
        { transaction: t }
      );
      record = existing;
    } else {
      record = await DecisionVerificationAndSummary.create(
        {
          CLAIM_NUMBER: claimNumber,
          VERIFIER_DECISION: verifierDecision,
          VERIFIER_REMARKS: verifierRemarks || null,
          SUMMARY_REMARKS: summaryRemarks || null,
          VERIFICATION_DATE: new Date(),
          VERIFIED_BY: verifiedBy,
        },
        { transaction: t }
      );
    }

    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });
    await claim.update(
      {
        STATUS: `Verification: ${verifierDecision}`,
        MODIFIED_BY: verifiedBy,
        MODIFIED_AT: new Date(),
      },
      { transaction: t }
    );

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: claim.POLICY_ID,
        STATUS: `Verification: ${verifierDecision}`,
        DECISION: verifierDecision,
        REMARKS: verifierRemarks || null,
        MODIFIED_BY: verifiedBy,
        MODIFIED_ON: new Date(),
        CREATED_BY: verifiedBy,
        CREATED_ON: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    res.json(record);
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

module.exports = {
  getSystemDecision,
  saveSystemDecision,
  saveAccessorDecision,
  saveVerificationDecision,
};
