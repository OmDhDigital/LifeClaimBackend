const sequelize = require('../config/sequelize');
const { Op } = require('sequelize');
const Claim = require('../models/Claim');
const ClaimSequence = require('../models/ClaimSequence');
const IntimationDetail = require('../models/IntimationDetail');
const LifeAssuredDetail = require('../models/LifeAssuredDetail');
const ContactDetail = require('../models/ContactDetail');
const ClaimantDetail = require('../models/ClaimantDetail');
const PayeeDetail = require('../models/PayeeDetail');
const HospitalDetails = require('../models/HospitalDetails');
const DoctorDetails = require('../models/DoctorDetails');
const WitnessDetails = require('../models/WitnessDetails');
const IncomeDetails = require('../models/IncomeDetails');
const ProofDetails = require('../models/ProofDetails');
const InsuranceProofDetails = require('../models/InsuranceProofDetails');
const ParallelPolicy = require('../models/ParallelPolicy');
const RiderDetailsTable = require('../models/RiderDetailsTable');
const StatusHistory = require('../models/StatusHistory');
const logger = require('../config/logConfig');

// ─── Claim number generation ──────────────────────────────────────────────────
// Format: LC<YY><6-digit-seq>  e.g. LC260000001
async function generateClaimNumber(transaction) {
  const seq = await ClaimSequence.findOne({
    where: { ID: 1 },
    transaction,
    lock: transaction.LOCK.UPDATE,
  });

  const next = seq ? parseInt(seq.SEQ_NO, 10) + 1 : 1;
  const year = new Date().getFullYear().toString().slice(-2);
  const claimNumber = `LC${year}${String(next).padStart(6, '0')}`;

  if (seq) {
    await seq.update({ SEQ_NO: String(next) }, { transaction });
  } else {
    await ClaimSequence.create({ ID: 1, SEQ_NO: String(next) }, { transaction });
  }

  return claimNumber;
}

// ─── Full registration ────────────────────────────────────────────────────────
async function registerClaim(data, createdBy) {
  const t = await sequelize.transaction();
  try {
    const {
      policyId, claimType, source, placeOfClaim,
      dateOfDeath, dateOfDisability, dateOfAccident,
      declaredByDoctor, firPmReceived, covidDiagnosisDate,
      productCode, productType, channel,
      branchCode, branchName, zone, region,
      advisorCode, advisorName, umCode,
      premiumPaidYear, policyAge, policyStatusOnDod,
      intimation, lifeAssured, contact, claimants, payees,
    } = data;

    const claimNumber = await generateClaimNumber(t);

    const claim = await Claim.create(
      {
        POLICY_ID: policyId,
        CLAIM_NUMBER: claimNumber,
        STATUS: 'Registered',
        CLAIM_TYPE: claimType,
        SOURCE: source || null,
        PLACE_OF_CLAIM: placeOfClaim || null,
        DATE_OF_DEATH: dateOfDeath || null,
        DATE_OF_DISABILITY: dateOfDisability || null,
        DATE_OF_ACCIDENT: dateOfAccident || null,
        DECLARED_BY_DOCTOR: declaredByDoctor || null,
        FIR_PM_RECEIVED: firPmReceived || null,
        COVID_DIAGNOSIS_DATE: covidDiagnosisDate || null,
        PRODUCT_CODE: productCode || null,
        PRODUCT_TYPE: productType || null,
        CHANNEL: channel || null,
        BRANCH_CODE: branchCode || null,
        BRANCH_NAME: branchName || null,
        ZONE: zone || null,
        REGION: region || null,
        ADVISOR_CODE: advisorCode || null,
        ADVISOR_NAME: advisorName || null,
        UM_CODE: umCode || null,
        PREMIUM_PAID_YEAR: premiumPaidYear || null,
        POLICY_AGE: policyAge || null,
        POLICY_STATUS_ON_DOD: policyStatusOnDod || null,
        INITIATION_DATE: new Date(),
        CREATED_AT: new Date(),
        CREATED_BY: createdBy,
      },
      { transaction: t }
    );

    if (intimation) {
      await IntimationDetail.create({ CLAIM_NUMBER: claimNumber, ...intimation }, { transaction: t });
    }
    if (lifeAssured) {
      await LifeAssuredDetail.create({ CLAIM_NUMBER: claimNumber, ...lifeAssured }, { transaction: t });
    }
    if (contact) {
      await ContactDetail.create({ CLAIM_NUMBER: claimNumber, ...contact }, { transaction: t });
    }
    if (claimants?.length) {
      await ClaimantDetail.bulkCreate(
        claimants.map((c) => ({ CLAIM_NUMBER: claimNumber, ...c })),
        { transaction: t }
      );
    }
    if (payees?.length) {
      await PayeeDetail.bulkCreate(
        payees.map((p) => ({ CLAIM_NUMBER: claimNumber, ...p })),
        { transaction: t }
      );
    }

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: policyId,
        STATUS: 'Registered',
        MODIFIED_BY: createdBy,
        CREATED_BY: createdBy,
        MODIFIED_ON: new Date(),
        CREATED_ON: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    logger.info(`Claim registered: ${claimNumber} by ${createdBy}`);
    return { claimNumber, claimId: claim.CLAIM_ID };
  } catch (err) {
    await t.rollback();
    throw err;
  }
}

// ─── Full detail fetch ────────────────────────────────────────────────────────
async function getClaimWithAllDetails(claimNumber) {
  const [
    claim,
    intimation,
    lifeAssured,
    contact,
    claimants,
    payees,
    hospital,
    doctor,
    witnesses,
    income,
    proofs,
    insuranceProofs,
    parallelPolicies,
    riders,
    statusHistory,
  ] = await Promise.all([
    Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    IntimationDetail.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    LifeAssuredDetail.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    ContactDetail.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    ClaimantDetail.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    PayeeDetail.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    HospitalDetails.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    DoctorDetails.findOne({ where: { CLAIM_NUMBER: claimNumber } }),
    WitnessDetails.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    IncomeDetails.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    ProofDetails.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    InsuranceProofDetails.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    ParallelPolicy.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    RiderDetailsTable.findAll({ where: { CLAIM_NUMBER: claimNumber } }),
    StatusHistory.findAll({ where: { CLAIM_NUMBER: claimNumber }, order: [['CREATED_ON', 'ASC']] }),
  ]);

  if (!claim) return null;

  return {
    claim, intimation, lifeAssured, contact, claimants, payees,
    hospital, doctor, witnesses, income, proofs, insuranceProofs,
    parallelPolicies, riders, statusHistory,
  };
}

// ─── Status transition ────────────────────────────────────────────────────────
async function transitionStatus(claimNumber, newStatus, modifiedBy, { remarks, decision } = {}) {
  const t = await sequelize.transaction();
  try {
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });
    if (!claim) throw Object.assign(new Error('Claim not found'), { status: 404 });

    await claim.update(
      { STATUS: newStatus, MODIFIED_BY: modifiedBy, MODIFIED_AT: new Date() },
      { transaction: t }
    );

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: claim.POLICY_ID,
        STATUS: newStatus,
        DECISION: decision || null,
        REMARKS: remarks || null,
        MODIFIED_BY: modifiedBy,
        MODIFIED_ON: new Date(),
        CREATED_BY: modifiedBy,
        CREATED_ON: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    logger.info(`Claim ${claimNumber} → ${newStatus} by ${modifiedBy}`);
    return { claimNumber, status: newStatus };
  } catch (err) {
    await t.rollback();
    throw err;
  }
}

// ─── Assignment ───────────────────────────────────────────────────────────────
async function assignClaim(claimNumber, assignedTo, assignedBy, { role, assessmentUsername, assessmentUserId, remarks } = {}) {
  const t = await sequelize.transaction();
  try {
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });
    if (!claim) throw Object.assign(new Error('Claim not found'), { status: 404 });

    await claim.update(
      {
        ASSIGNED_TO: assignedTo,
        ROLE: role || claim.ROLE,
        ASSESSMENT_USERNAME: assessmentUsername || assignedTo,
        ASSESSMENT_USERID: assessmentUserId || null,
        MODIFIED_BY: assignedBy,
        MODIFIED_AT: new Date(),
      },
      { transaction: t }
    );

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: claim.POLICY_ID,
        STATUS: claim.STATUS,
        REMARKS: remarks || `Assigned to ${assignedTo}`,
        MODIFIED_BY: assignedBy,
        MODIFIED_ON: new Date(),
        CREATED_BY: assignedBy,
        CREATED_ON: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    return { claimNumber, assignedTo };
  } catch (err) {
    await t.rollback();
    throw err;
  }
}

// ─── Claim amount calculation ─────────────────────────────────────────────────
// Business rules:
//   - Early claim (policyAge < 3 years) and not COVID → 20% deduction on base SA
//   - ADBR flag + Death claim → additional payout equal to base SA
//   - HNI threshold: SA > ₹50,00,000
function calculateClaimAmount({ sumAssured, policyAgeYears, claimType, adbrFlag, deathFlag, covidClaim, riders = [] }) {
  const base = parseFloat(sumAssured);

  let deductionPercent = 0;
  let deductionReason = null;
  if (policyAgeYears !== undefined && policyAgeYears < 3 && !covidClaim) {
    deductionPercent = 20;
    deductionReason = 'Early claim (policy age < 3 years)';
  }

  const deductionAmount = (base * deductionPercent) / 100;
  const netBase = base - deductionAmount;

  let riderTotal = 0;
  const riderBreakdown = [];
  for (const r of riders) {
    const decision = r.riderDecision || r.RIDER_DECISION;
    const amount = parseFloat(r.riderSumAssured || r.RIDER_SUM_ASSURED || 0);
    if (decision === 'Approved' || decision === 'Payable') {
      riderTotal += amount;
      riderBreakdown.push({ riderCode: r.riderCode || r.RIDER_CODE, amount, decision });
    }
  }

  const adbrAmount = (adbrFlag && deathFlag && claimType === 'Death') ? base : 0;
  const totalPayable = netBase + riderTotal + adbrAmount;
  const hniFlag = base > 5000000;

  return { base, deductionPercent, deductionAmount, deductionReason, netBase, riderTotal, riderBreakdown, adbrAmount, totalPayable, hniFlag };
}

// ─── List with filters ────────────────────────────────────────────────────────
async function listClaims({ status, assignedTo, claimType, role, fromDate, toDate, page = 1, limit = 20 } = {}) {
  const where = {};
  if (status) where.STATUS = status;
  if (assignedTo) where.ASSIGNED_TO = assignedTo;
  if (claimType) where.CLAIM_TYPE = claimType;
  if (role) where.ROLE = role;
  if (fromDate || toDate) {
    where.INITIATION_DATE = {};
    if (fromDate) where.INITIATION_DATE[Op.gte] = new Date(fromDate);
    if (toDate) where.INITIATION_DATE[Op.lte] = new Date(toDate);
  }

  const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
  const { count, rows } = await Claim.findAndCountAll({
    where,
    limit: parseInt(limit, 10),
    offset,
    order: [['CREATED_AT', 'DESC']],
  });

  return { total: count, page: parseInt(page, 10), limit: parseInt(limit, 10), data: rows };
}

module.exports = {
  generateClaimNumber,
  registerClaim,
  getClaimWithAllDetails,
  transitionStatus,
  assignClaim,
  calculateClaimAmount,
  listClaims,
};
