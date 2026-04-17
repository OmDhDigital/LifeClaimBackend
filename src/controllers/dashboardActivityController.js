const { Op } = require('sequelize');
const sequelize = require('../config/sequelize');
const Claim = require('../models/Claim');
const StatusHistory = require('../models/StatusHistory');
const db = require('../config/dbConfig');

async function getDashboardStats(req, res, next) {
  try {
    const username = req.user?.username;
    const roles = req.user?.roles || [];

    const isAdmin = roles.includes('admin') || roles.includes('Admin');
    const whereBase = isAdmin ? {} : { ASSIGNED_TO: username };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [total, open, pendingRequirement, decidedToday, registeredToday] = await Promise.all([
      Claim.count({ where: whereBase }),
      Claim.count({
        where: { ...whereBase, STATUS: { [Op.notIn]: ['Closed', 'Paid', 'Repudiated', 'Withdrawn'] } },
      }),
      Claim.count({ where: { ...whereBase, STATUS: 'Pending Requirement' } }),
      Claim.count({
        where: {
          ...whereBase,
          STATUS: { [Op.in]: ['Approved', 'Repudiated'] },
          MODIFIED_AT: { [Op.gte]: today },
        },
      }),
      Claim.count({ where: { ...whereBase, CREATED_AT: { [Op.gte]: today } } }),
    ]);

    res.json({ total, open, pendingRequirement, decidedToday, registeredToday });
  } catch (err) {
    next(err);
  }
}

async function getRecentActivity(req, res, next) {
  try {
    const username = req.user?.username;
    const roles = req.user?.roles || [];
    const isAdmin = roles.includes('admin') || roles.includes('Admin');

    const where = {};
    if (!isAdmin) where.MODIFIED_BY = username;

    const activity = await StatusHistory.findAll({
      where,
      order: [['CREATED_ON', 'DESC']],
      limit: 20,
    });

    res.json(activity);
  } catch (err) {
    next(err);
  }
}

async function getClaimsStatusBreakdown(req, res, next) {
  try {
    const username = req.user?.username;
    const roles = req.user?.roles || [];
    const isAdmin = roles.includes('admin') || roles.includes('Admin');

    let sql = `SELECT STATUS, COUNT(*) as count FROM claims`;
    const params = [];

    if (!isAdmin) {
      sql += ` WHERE ASSIGNED_TO = ?`;
      params.push(username);
    }

    sql += ` GROUP BY STATUS ORDER BY count DESC`;

    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getClaimsTrend(req, res, next) {
  try {
    const { days = 30 } = req.query;
    const fromDate = new Date();
    fromDate.setDate(fromDate.getDate() - parseInt(days, 10));

    const [rows] = await db.execute(
      `SELECT DATE(CREATED_AT) as date, COUNT(*) as count
       FROM claims
       WHERE CREATED_AT >= ?
       GROUP BY DATE(CREATED_AT)
       ORDER BY date ASC`,
      [fromDate]
    );

    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getPendingByAssessor(req, res, next) {
  try {
    const [rows] = await db.execute(
      `SELECT ASSIGNED_TO, COUNT(*) as pendingCount
       FROM claims
       WHERE STATUS NOT IN ('Closed','Paid','Repudiated','Withdrawn')
         AND ASSIGNED_TO IS NOT NULL
       GROUP BY ASSIGNED_TO
       ORDER BY pendingCount DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getDashboardStats,
  getRecentActivity,
  getClaimsStatusBreakdown,
  getClaimsTrend,
  getPendingByAssessor,
};
