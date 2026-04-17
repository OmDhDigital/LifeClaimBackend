const { Op } = require('sequelize');
const AgentRepudiationHistory = require('../models/AgentRepudiationHistory');

async function getAgentRepudiation(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const records = await AgentRepudiationHistory.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['REPUDIATION_DATE', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function getAgentHistory(req, res, next) {
  try {
    const { agentCode } = req.params;
    const records = await AgentRepudiationHistory.findAll({
      where: { AGENT_CODE: agentCode },
      order: [['REPUDIATION_DATE', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function saveAgentRepudiation(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const {
      agentCode,
      agentName,
      repudiationDate,
      repudiationReason,
      repudiationCount,
      remarks,
    } = req.body;

    const record = await AgentRepudiationHistory.create({
      CLAIM_NUMBER: claimNumber,
      AGENT_CODE: agentCode || null,
      AGENT_NAME: agentName || null,
      REPUDIATION_DATE: repudiationDate || new Date(),
      REPUDIATION_REASON: repudiationReason || null,
      REPUDIATION_COUNT: repudiationCount || null,
      REMARKS: remarks || null,
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function searchAgentRepudiation(req, res, next) {
  try {
    const { agentCode, agentName, fromDate, toDate } = req.query;
    const where = {};

    if (agentCode) where.AGENT_CODE = { [Op.like]: `%${agentCode}%` };
    if (agentName) where.AGENT_NAME = { [Op.like]: `%${agentName}%` };
    if (fromDate || toDate) {
      where.REPUDIATION_DATE = {};
      if (fromDate) where.REPUDIATION_DATE[Op.gte] = new Date(fromDate);
      if (toDate) where.REPUDIATION_DATE[Op.lte] = new Date(toDate);
    }

    const records = await AgentRepudiationHistory.findAll({
      where,
      order: [['REPUDIATION_DATE', 'DESC']],
    });
    res.json(records);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAgentRepudiation,
  getAgentHistory,
  saveAgentRepudiation,
  searchAgentRepudiation,
};
