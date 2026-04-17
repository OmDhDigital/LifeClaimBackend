const sequelize = require('../config/sequelize');
const Claim = require('../models/Claim');
const ClaimSequence = require('../models/ClaimSequence');
const IntimationDetail = require('../models/IntimationDetail');
const LifeAssuredDetail = require('../models/LifeAssuredDetail');
const ContactDetail = require('../models/ContactDetail');
const ClaimantDetail = require('../models/ClaimantDetail');
const PayeeDetail = require('../models/PayeeDetail');
const StatusHistory = require('../models/StatusHistory');
const logger = require('../config/logConfig');

async function generateClaimNumber(t) {
  const seq = await ClaimSequence.findOne({
    where: { ID: 1 },
    transaction: t,
    lock: t.LOCK.UPDATE,
  });

  const next = seq ? parseInt(seq.SEQ_NO, 10) + 1 : 1;
  const year = new Date().getFullYear().toString().slice(-2);
  const claimNumber = `LC${year}${String(next).padStart(6, '0')}`;

  if (seq) {
    await seq.update({ SEQ_NO: String(next) }, { transaction: t });
  } else {
    await ClaimSequence.create({ ID: 1, SEQ_NO: String(next) }, { transaction: t });
  }

  return claimNumber;
}

async function registerClaim(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const {
      policyId,
      claimType,
      source,
      placeOfClaim,
      dateOfDeath,
      dateOfDisability,
      dateOfAccident,
      declaredByDoctor,
      firPmReceived,
      covidDiagnosisDate,
      productCode,
      productType,
      channel,
      branchCode,
      branchName,
      zone,
      region,
      advisorCode,
      advisorName,
      umCode,
      premiumPaidYear,
      policyAge,
      policyStatusOnDod,
      intimation,
      lifeAssured,
      contact,
      claimants,
      payees,
    } = req.body;

    const createdBy = req.user?.username || 'system';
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
      await IntimationDetail.create(
        { CLAIM_NUMBER: claimNumber, ...intimation },
        { transaction: t }
      );
    }

    if (lifeAssured) {
      await LifeAssuredDetail.create(
        { CLAIM_NUMBER: claimNumber, ...lifeAssured },
        { transaction: t }
      );
    }

    if (contact) {
      await ContactDetail.create(
        { CLAIM_NUMBER: claimNumber, ...contact },
        { transaction: t }
      );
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
    res.status(201).json({
      claimNumber,
      claimId: claim.CLAIM_ID,
      message: 'Claim registered successfully',
    });
  } catch (err) {
    await t.rollback();
    logger.error('registerClaim error:', err.message);
    next(err);
  }
}

module.exports = { registerClaim };
