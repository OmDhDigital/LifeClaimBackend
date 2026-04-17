const { Op } = require('sequelize');
const sequelize = require('../config/sequelize');
const Claim = require('../models/Claim');
const IntimationDetail = require('../models/IntimationDetail');
const LifeAssuredDetail = require('../models/LifeAssuredDetail');
const ContactDetail = require('../models/ContactDetail');
const ClaimantDetail = require('../models/ClaimantDetail');
const PayeeDetail = require('../models/PayeeDetail');
const StatusHistory = require('../models/StatusHistory');
const HospitalDetails = require('../models/HospitalDetails');
const DoctorDetails = require('../models/DoctorDetails');
const WitnessDetails = require('../models/WitnessDetails');
const IncomeDetails = require('../models/IncomeDetails');
const ProofDetails = require('../models/ProofDetails');
const InsuranceProofDetails = require('../models/InsuranceProofDetails');
const ParallelPolicy = require('../models/ParallelPolicy');
const RiderDetailsTable = require('../models/RiderDetailsTable');
const logger = require('../config/logConfig');

async function getClaimByUsername(req, res, next) {
  try {
    const { username } = req.params;
    const claims = await Claim.findAll({
      where: { ASSIGNED_TO: username },
      order: [['CREATED_AT', 'DESC']],
    });
    res.json(claims);
  } catch (err) {
    next(err);
  }
}

async function getClaimByNumber(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    res.json(claim);
  } catch (err) {
    next(err);
  }
}

async function getClaimDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;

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
    ]);

    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    res.json({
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
    });
  } catch (err) {
    next(err);
  }
}

async function updateClaim(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const updatedBy = req.user?.username || 'system';

    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    await claim.update({ ...req.body, MODIFIED_BY: updatedBy, MODIFIED_AT: new Date() });
    res.json({ message: 'Claim updated', claimNumber });
  } catch (err) {
    next(err);
  }
}

async function updateClaimStatus(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { claimNumber } = req.params;
    const { status, remarks, decision } = req.body;
    const modifiedBy = req.user?.username || 'system';

    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });
    if (!claim) {
      await t.rollback();
      return res.status(404).json({ message: 'Claim not found' });
    }

    await claim.update(
      { STATUS: status, MODIFIED_BY: modifiedBy, MODIFIED_AT: new Date() },
      { transaction: t }
    );

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: claim.POLICY_ID,
        STATUS: status,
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
    logger.info(`Claim ${claimNumber} status → ${status} by ${modifiedBy}`);
    res.json({ message: 'Status updated', claimNumber, status });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function assignClaim(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { claimNumber } = req.params;
    const { assignedTo, role, assessmentUsername, assessmentUserId } = req.body;
    const modifiedBy = req.user?.username || 'system';

    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });
    if (!claim) {
      await t.rollback();
      return res.status(404).json({ message: 'Claim not found' });
    }

    await claim.update(
      {
        ASSIGNED_TO: assignedTo,
        ROLE: role || claim.ROLE,
        ASSESSMENT_USERNAME: assessmentUsername || claim.ASSESSMENT_USERNAME,
        ASSESSMENT_USERID: assessmentUserId || claim.ASSESSMENT_USERID,
        MODIFIED_BY: modifiedBy,
        MODIFIED_AT: new Date(),
      },
      { transaction: t }
    );

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: claim.POLICY_ID,
        STATUS: claim.STATUS,
        REMARKS: `Assigned to ${assignedTo}`,
        MODIFIED_BY: modifiedBy,
        MODIFIED_ON: new Date(),
        CREATED_BY: modifiedBy,
        CREATED_ON: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    res.json({ message: 'Claim assigned', claimNumber, assignedTo });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function getClaimsList(req, res, next) {
  try {
    const {
      status,
      assignedTo,
      claimType,
      role,
      page = 1,
      limit = 20,
    } = req.query;

    const where = {};
    if (status) where.STATUS = status;
    if (assignedTo) where.ASSIGNED_TO = assignedTo;
    if (claimType) where.CLAIM_TYPE = claimType;
    if (role) where.ROLE = role;

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows } = await Claim.findAndCountAll({
      where,
      limit: parseInt(limit, 10),
      offset,
      order: [['CREATED_AT', 'DESC']],
    });

    res.json({
      total: count,
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      data: rows,
    });
  } catch (err) {
    next(err);
  }
}

async function updateClaimSection(req, res, next) {
  try {
    const { claimNumber, section } = req.params;
    const modifiedBy = req.user?.username || 'system';

    const modelMap = {
      intimation: IntimationDetail,
      lifeAssured: LifeAssuredDetail,
      contact: ContactDetail,
      hospital: HospitalDetails,
      doctor: DoctorDetails,
    };

    const Model = modelMap[section];
    if (!Model) return res.status(400).json({ message: `Unknown section: ${section}` });

    const record = await Model.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (record) {
      await record.update(req.body);
    } else {
      await Model.create({ CLAIM_NUMBER: claimNumber, ...req.body });
    }

    await Claim.update(
      { MODIFIED_BY: modifiedBy, MODIFIED_AT: new Date() },
      { where: { CLAIM_NUMBER: claimNumber } }
    );

    res.json({ message: `${section} updated`, claimNumber });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getClaimByUsername,
  getClaimByNumber,
  getClaimDetails,
  updateClaim,
  updateClaimStatus,
  assignClaim,
  getClaimsList,
  updateClaimSection,
};
