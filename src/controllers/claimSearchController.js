const { Op } = require('sequelize');
const Claim = require('../models/Claim');
const StatusHistory = require('../models/StatusHistory');

async function searchClaims(req, res, next) {
  try {
    const {
      claimNumber,
      policyId,
      status,
      claimType,
      assignedTo,
      fromDate,
      toDate,
      branchCode,
      zone,
      region,
      page = 1,
      limit = 20,
    } = req.query;

    const where = {};

    if (claimNumber) where.CLAIM_NUMBER = { [Op.like]: `%${claimNumber}%` };
    if (policyId) where.POLICY_ID = { [Op.like]: `%${policyId}%` };
    if (status) where.STATUS = status;
    if (claimType) where.CLAIM_TYPE = claimType;
    if (assignedTo) where.ASSIGNED_TO = assignedTo;
    if (branchCode) where.BRANCH_CODE = branchCode;
    if (zone) where.ZONE = zone;
    if (region) where.REGION = region;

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

async function searchClaimsByPolicy(req, res, next) {
  try {
    const { policyId } = req.params;
    const claims = await Claim.findAll({
      where: { POLICY_ID: policyId },
      order: [['CREATED_AT', 'DESC']],
    });
    res.json(claims);
  } catch (err) {
    next(err);
  }
}

async function searchClaimsByBody(req, res, next) {
  try {
    const { claimNumber, policyId, status, assignedTo } = req.body;
    const where = {};
    if (claimNumber) where.CLAIM_NUMBER = { [Op.like]: `%${claimNumber}%` };
    if (policyId) where.POLICY_ID = { [Op.like]: `%${policyId}%` };
    if (status) where.STATUS = status;
    if (assignedTo) where.ASSIGNED_TO = assignedTo;
    const claims = await Claim.findAll({ where, order: [['CREATED_AT', 'DESC']], limit: 50 });
    res.json(claims);
  } catch (err) {
    next(err);
  }
}

async function updateAssessor(req, res, next) {
  try {
    const { assessor, claimNumber, username } = req.body;
    const modifiedBy = username || req.user?.username || 'system';
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    await claim.update({ ASSESSMENT_USERNAME: assessor, ASSIGNED_TO: assessor, MODIFIED_BY: modifiedBy, MODIFIED_AT: new Date() });
    res.json({ message: 'Assessor updated', claimNumber, assessor });
  } catch (err) {
    next(err);
  }
}

async function updateVerifier(req, res, next) {
  try {
    const { verifier, claimNumber, username } = req.body;
    const modifiedBy = username || req.user?.username || 'system';
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    await claim.update({ APPROVER_USERNAME: verifier, MODIFIED_BY: modifiedBy, MODIFIED_AT: new Date() });
    res.json({ message: 'Verifier updated', claimNumber, verifier });
  } catch (err) {
    next(err);
  }
}

module.exports = { searchClaims, searchClaimsByPolicy, searchClaimsByBody, updateAssessor, updateVerifier };
