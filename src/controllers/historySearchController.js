const { Op } = require('sequelize');
const StatusHistory = require('../models/StatusHistory');
const Claim = require('../models/Claim');

async function getStatusHistory(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const history = await StatusHistory.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['CREATED_ON', 'ASC']],
    });
    res.json(history);
  } catch (err) {
    next(err);
  }
}

async function getStatusHistoryByPolicy(req, res, next) {
  try {
    const { policyNumber } = req.params;
    const history = await StatusHistory.findAll({
      where: { POLICY_NUMBER: policyNumber },
      order: [['CREATED_ON', 'DESC']],
    });
    res.json(history);
  } catch (err) {
    next(err);
  }
}

async function searchHistory(req, res, next) {
  try {
    const {
      claimNumber,
      policyNumber,
      status,
      modifiedBy,
      fromDate,
      toDate,
      page = 1,
      limit = 20,
    } = req.query;

    const where = {};
    if (claimNumber) where.CLAIM_NUMBER = { [Op.like]: `%${claimNumber}%` };
    if (policyNumber) where.POLICY_NUMBER = { [Op.like]: `%${policyNumber}%` };
    if (status) where.STATUS = status;
    if (modifiedBy) where.MODIFIED_BY = modifiedBy;
    if (fromDate || toDate) {
      where.CREATED_ON = {};
      if (fromDate) where.CREATED_ON[Op.gte] = new Date(fromDate);
      if (toDate) where.CREATED_ON[Op.lte] = new Date(toDate);
    }

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);
    const { count, rows } = await StatusHistory.findAndCountAll({
      where,
      limit: parseInt(limit, 10),
      offset,
      order: [['CREATED_ON', 'DESC']],
    });

    res.json({ total: count, page: parseInt(page, 10), limit: parseInt(limit, 10), data: rows });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStatusHistory, getStatusHistoryByPolicy, searchHistory };
