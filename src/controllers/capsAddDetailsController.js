// Handles: /api/capsAddDetails, /api/case-search, /api/Assessment, /api/caseassignment
const { Op } = require('sequelize');
const sequelize = require('../config/sequelize');
const Claim = require('../models/Claim');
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
const IibEnquiry = require('../models/IibEnquiry');
const Telecalling = require('../models/Telecalling');
const PriorityFlag = require('../models/PriorityFlag');
const CaseTrigger = require('../models/CaseTrigger');
const StatusHistory = require('../models/StatusHistory');
const logger = require('../config/logConfig');

// ─── Case Search ──────────────────────────────────────────────────────────────

async function caseSearch(req, res, next) {
  try {
    const { claimNumber, policyId, status, assignedTo, claimType, fromDate, toDate, page = 1, limit = 20 } = req.query;

    const where = {};
    if (claimNumber) where.CLAIM_NUMBER = { [Op.like]: `%${claimNumber}%` };
    if (policyId) where.POLICY_ID = { [Op.like]: `%${policyId}%` };
    if (status) where.STATUS = status;
    if (assignedTo) where.ASSIGNED_TO = assignedTo;
    if (claimType) where.CLAIM_TYPE = claimType;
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
      order: [['INITIATION_DATE', 'DESC']],
    });

    res.json({ total: count, page: parseInt(page, 10), limit: parseInt(limit, 10), data: rows });
  } catch (err) {
    next(err);
  }
}

// ─── Upsert sub-detail sections ───────────────────────────────────────────────

async function saveIntimationDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const existing = await IntimationDetail.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update(req.body);
      return res.json(existing);
    }
    const record = await IntimationDetail.create({ CLAIM_NUMBER: claimNumber, ...req.body });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function saveLifeAssuredDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const existing = await LifeAssuredDetail.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update(req.body);
      return res.json(existing);
    }
    const record = await LifeAssuredDetail.create({ CLAIM_NUMBER: claimNumber, ...req.body });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function saveContactDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const existing = await ContactDetail.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update(req.body);
      return res.json(existing);
    }
    const record = await ContactDetail.create({ CLAIM_NUMBER: claimNumber, ...req.body });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function saveHospitalDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const existing = await HospitalDetails.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update(req.body);
      return res.json(existing);
    }
    const record = await HospitalDetails.create({ CLAIM_NUMBER: claimNumber, ...req.body });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function saveDoctorDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const existing = await DoctorDetails.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update(req.body);
      return res.json(existing);
    }
    const record = await DoctorDetails.create({ CLAIM_NUMBER: claimNumber, ...req.body });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function saveClaimantDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { claimants } = req.body;

    if (!Array.isArray(claimants)) {
      return res.status(400).json({ message: 'claimants must be an array' });
    }

    await ClaimantDetail.destroy({ where: { CLAIM_NUMBER: claimNumber } });
    const records = await ClaimantDetail.bulkCreate(
      claimants.map((c) => ({ CLAIM_NUMBER: claimNumber, ...c }))
    );
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function savePayeeDetails(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { payees } = req.body;

    if (!Array.isArray(payees)) {
      return res.status(400).json({ message: 'payees must be an array' });
    }

    await PayeeDetail.destroy({ where: { CLAIM_NUMBER: claimNumber } });
    const records = await PayeeDetail.bulkCreate(
      payees.map((p) => ({ CLAIM_NUMBER: claimNumber, ...p }))
    );
    res.json(records);
  } catch (err) {
    next(err);
  }
}

// ─── IIB / Telecalling / Priority / Case Trigger ─────────────────────────────

async function getIibEnquiry(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const records = await IibEnquiry.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['ENQUIRY_DATE', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function saveIibEnquiry(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const record = await IibEnquiry.create({ CLAIM_NUMBER: claimNumber, ...req.body });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function getTelecalling(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const records = await Telecalling.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['CALL_DATE', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function saveTelecalling(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const calledBy = req.user?.username || 'system';
    const record = await Telecalling.create({
      CLAIM_NUMBER: claimNumber,
      CALLED_BY: calledBy,
      CALL_DATE: new Date(),
      ...req.body,
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function getPriorityFlags(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const flags = await PriorityFlag.findAll({ where: { CLAIM_NUMBER: claimNumber } });
    res.json(flags);
  } catch (err) {
    next(err);
  }
}

async function savePriorityFlag(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const flaggedBy = req.user?.username || 'system';
    const record = await PriorityFlag.create({
      CLAIM_NUMBER: claimNumber,
      FLAGGED_BY: flaggedBy,
      FLAG_DATE: new Date(),
      ...req.body,
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function getCaseTriggers(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const triggers = await CaseTrigger.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['TRIGGER_DATE', 'DESC']],
    });
    res.json(triggers);
  } catch (err) {
    next(err);
  }
}

async function saveCaseTrigger(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const triggerBy = req.user?.username || 'system';
    const record = await CaseTrigger.create({
      CLAIM_NUMBER: claimNumber,
      TRIGGER_BY: triggerBy,
      TRIGGER_DATE: new Date(),
      ...req.body,
    });
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

// ─── Case Assignment ──────────────────────────────────────────────────────────

async function assignCase(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { claimNumber } = req.params;
    const { assignedTo, role, remarks } = req.body;
    const assignedBy = req.user?.username || 'system';

    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });
    if (!claim) {
      await t.rollback();
      return res.status(404).json({ message: 'Claim not found' });
    }

    await claim.update(
      { ASSIGNED_TO: assignedTo, ROLE: role || claim.ROLE, MODIFIED_BY: assignedBy, MODIFIED_AT: new Date() },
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
    logger.info(`Case ${claimNumber} assigned to ${assignedTo} by ${assignedBy}`);
    res.json({ message: 'Case assigned', claimNumber, assignedTo });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function addCaseAssignment(req, res, next) {
  try {
    const { data, uploadedBy } = req.body;
    const assignedBy = uploadedBy || req.user?.username || 'system';
    const records = Array.isArray(data) ? data : [data].filter(Boolean);
    const results = [];
    for (const item of records) {
      const { claimNumber, assignedTo, role } = item || {};
      if (!claimNumber) continue;
      await Claim.update(
        { ASSIGNED_TO: assignedTo, ROLE: role, MODIFIED_BY: assignedBy, MODIFIED_AT: new Date() },
        { where: { CLAIM_NUMBER: claimNumber } }
      );
      results.push({ claimNumber, assignedTo });
    }
    res.json({ message: 'Case assignment complete', results });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  caseSearch,
  saveIntimationDetails,
  saveLifeAssuredDetails,
  saveContactDetails,
  saveHospitalDetails,
  saveDoctorDetails,
  saveClaimantDetails,
  savePayeeDetails,
  getIibEnquiry,
  saveIibEnquiry,
  getTelecalling,
  saveTelecalling,
  getPriorityFlags,
  savePriorityFlag,
  getCaseTriggers,
  saveCaseTrigger,
  assignCase,
  addCaseAssignment,
};
