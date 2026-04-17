const { Op } = require('sequelize');
const Claim = require('../models/Claim');
const StatusHistory = require('../models/StatusHistory');
const sequelize = require('../config/sequelize');
const logger = require('../config/logConfig');

// Pool = unassigned or pending claims available for assessors to pick up

async function getPool(req, res, next) {
  try {
    const {
      claimType,
      role,
      status = 'Registered',
      page = 1,
      limit = 20,
    } = req.query;

    const where = {
      ASSIGNED_TO: { [Op.or]: [null, ''] },
      STATUS: status,
    };

    if (claimType) where.CLAIM_TYPE = claimType;
    if (role) where.ROLE = role;

    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    const { count, rows } = await Claim.findAndCountAll({
      where,
      limit: parseInt(limit, 10),
      offset,
      order: [['INITIATION_DATE', 'ASC']],
    });

    res.json({ total: count, page: parseInt(page, 10), limit: parseInt(limit, 10), data: rows });
  } catch (err) {
    next(err);
  }
}

async function selfAssign(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { claimNumber } = req.params;
    const username = req.user?.username;
    const userId = req.user?.userId;

    if (!username) {
      await t.rollback();
      return res.status(401).json({ message: 'User not authenticated' });
    }

    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber }, transaction: t });
    if (!claim) {
      await t.rollback();
      return res.status(404).json({ message: 'Claim not found' });
    }

    if (claim.ASSIGNED_TO) {
      await t.rollback();
      return res.status(409).json({ message: `Claim already assigned to ${claim.ASSIGNED_TO}` });
    }

    await claim.update(
      {
        ASSIGNED_TO: username,
        ASSESSMENT_USERNAME: username,
        ASSESSMENT_USERID: userId ? String(userId) : null,
        MODIFIED_BY: username,
        MODIFIED_AT: new Date(),
      },
      { transaction: t }
    );

    await StatusHistory.create(
      {
        CLAIM_NUMBER: claimNumber,
        POLICY_NUMBER: claim.POLICY_ID,
        STATUS: claim.STATUS,
        REMARKS: `Self-assigned by ${username}`,
        MODIFIED_BY: username,
        MODIFIED_ON: new Date(),
        CREATED_BY: username,
        CREATED_ON: new Date(),
      },
      { transaction: t }
    );

    await t.commit();
    logger.info(`Claim ${claimNumber} self-assigned to ${username}`);
    res.json({ message: 'Claim assigned', claimNumber, assignedTo: username });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function bulkAssign(req, res, next) {
  const t = await sequelize.transaction();
  try {
    const { claimNumbers, assignTo } = req.body;
    const assignedBy = req.user?.username || 'system';

    if (!Array.isArray(claimNumbers) || !claimNumbers.length) {
      await t.rollback();
      return res.status(400).json({ message: 'claimNumbers array required' });
    }

    await Claim.update(
      { ASSIGNED_TO: assignTo, MODIFIED_BY: assignedBy, MODIFIED_AT: new Date() },
      { where: { CLAIM_NUMBER: { [Op.in]: claimNumbers } }, transaction: t }
    );

    const historyRecords = claimNumbers.map((cn) => ({
      CLAIM_NUMBER: cn,
      POLICY_NUMBER: '',
      STATUS: 'Assigned',
      REMARKS: `Bulk assigned to ${assignTo} by ${assignedBy}`,
      MODIFIED_BY: assignedBy,
      MODIFIED_ON: new Date(),
      CREATED_BY: assignedBy,
      CREATED_ON: new Date(),
    }));

    await StatusHistory.bulkCreate(historyRecords, { transaction: t });

    await t.commit();
    res.json({ message: 'Bulk assignment complete', count: claimNumbers.length, assignedTo: assignTo });
  } catch (err) {
    await t.rollback();
    next(err);
  }
}

async function getPoolByRole(req, res, next) {
  try {
    const { role } = req.body;
    const where = { ASSIGNED_TO: { [Op.or]: [null, ''] } };
    if (role) where.ROLE = role;
    const claims = await Claim.findAll({ where, order: [['INITIATION_DATE', 'ASC']] });
    res.json(claims);
  } catch (err) {
    next(err);
  }
}

async function assignFromPool(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { LoggedUser, role, checkboxValue } = req.body;
    const modifiedBy = req.user?.username || LoggedUser || 'system';
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const assignedTo = checkboxValue ? LoggedUser : null;
    await claim.update({ ASSIGNED_TO: assignedTo, ROLE: role || claim.ROLE, MODIFIED_BY: modifiedBy, MODIFIED_AT: new Date() });
    res.json({ message: 'Pool assignment updated', claimNumber, assignedTo });
  } catch (err) {
    next(err);
  }
}

module.exports = { getPool, selfAssign, bulkAssign, getPoolByRole, assignFromPool };
