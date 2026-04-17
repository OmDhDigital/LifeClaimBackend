const db = require('../config/dbConfig');
const User = require('../models/User');
const Claim = require('../models/Claim');
const { Op } = require('sequelize');
const logger = require('../config/logConfig');
const { TRACKED_USERS, hasActiveSession, recordLogout } = require('../services/auditLogService');

async function getAuditLogs(req, res, next) {
  try {
    const { username, fromDate, toDate, page = 1, limit = 50 } = req.query;
    const offset = (parseInt(page, 10) - 1) * parseInt(limit, 10);

    let sql = `SELECT * FROM life_claim.user_login_audit WHERE 1=1`;
    const params = [];

    if (username) { sql += ` AND USERNAME = ?`; params.push(username); }
    if (fromDate) { sql += ` AND LOGIN_AT >= ?`; params.push(fromDate); }
    if (toDate) { sql += ` AND LOGIN_AT <= ?`; params.push(toDate); }

    sql += ` ORDER BY LOGIN_AT DESC LIMIT ? OFFSET ?`;
    params.push(parseInt(limit, 10), offset);

    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getSystemStats(req, res, next) {
  try {
    const [
      totalClaims,
      openClaims,
      registeredToday,
      totalUsers,
      activeUsers,
    ] = await Promise.all([
      Claim.count(),
      Claim.count({
        where: { STATUS: { [Op.notIn]: ['Closed', 'Paid', 'Repudiated', 'Withdrawn'] } },
      }),
      Claim.count({
        where: {
          CREATED_AT: { [Op.gte]: new Date(new Date().setHours(0, 0, 0, 0)) },
        },
      }),
      User.count(),
      User.count({ where: { active: true } }),
    ]);

    res.json({ totalClaims, openClaims, registeredToday, totalUsers, activeUsers });
  } catch (err) {
    next(err);
  }
}

async function getClaimsByStatus(req, res, next) {
  try {
    const [rows] = await db.execute(
      `SELECT STATUS, COUNT(*) as count FROM claims GROUP BY STATUS ORDER BY count DESC`
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getAllUsers(req, res, next) {
  try {
    const users = await User.findAll({
      attributes: { exclude: ['password'] },
      order: [['username', 'ASC']],
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
}

async function toggleUserActive(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.update({ active: !user.active });
    logger.info(`User ${user.username} active status toggled to ${!user.active} by ${req.user?.username}`);
    res.json({ username: user.username, active: user.active });
  } catch (err) {
    next(err);
  }
}

async function unlockUser(req, res, next) {
  try {
    const { id } = req.params;
    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    await user.update({ failed_attempts: 0, lockout_until: null });
    logger.info(`User ${user.username} unlocked by ${req.user?.username}`);
    res.json({ message: `User ${user.username} unlocked` });
  } catch (err) {
    next(err);
  }
}

async function resetUserPassword(req, res, next) {
  try {
    const { id } = req.params;
    const { newPassword } = req.body;
    if (!newPassword) return res.status(400).json({ message: 'newPassword is required' });

    const user = await User.findByPk(id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // User.beforeSave hook will hash the password
    await user.update({ password: newPassword, failed_attempts: 0, lockout_until: null });
    logger.info(`Password reset for user ${user.username} by admin ${req.user?.username}`);
    res.json({ message: 'Password reset successful' });
  } catch (err) {
    next(err);
  }
}

// Alias: frontend calls /summary but controller is getSystemStats
const getSummary = getSystemStats;

async function getRecentClaimsAdmin(req, res, next) {
  try {
    const { limit = 50, view = 'all' } = req.query;
    const where = {};
    if (view === 'open') {
      where.STATUS = { [Op.notIn]: ['Closed', 'Paid', 'Repudiated', 'Withdrawn'] };
    }
    const claims = await Claim.findAll({
      where,
      limit: parseInt(limit, 10),
      order: [['CREATED_AT', 'DESC']],
    });
    res.json(claims);
  } catch (err) {
    next(err);
  }
}

async function getReportSummary(req, res, next) {
  try {
    const { range, from, to } = req.query;
    const where = {};
    if (from || to) {
      where.CREATED_AT = {};
      if (from) where.CREATED_AT[Op.gte] = new Date(from);
      if (to) where.CREATED_AT[Op.lte] = new Date(to);
    } else if (range) {
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - (parseInt(range, 10) || 30));
      where.CREATED_AT = { [Op.gte]: fromDate };
    }
    const [total, approved, repudiated, pending] = await Promise.all([
      Claim.count({ where }),
      Claim.count({ where: { ...where, STATUS: 'Approved' } }),
      Claim.count({ where: { ...where, STATUS: 'Repudiated' } }),
      Claim.count({ where: { ...where, STATUS: { [Op.notIn]: ['Closed', 'Paid', 'Repudiated', 'Withdrawn', 'Approved'] } } }),
    ]);
    res.json({ total, approved, repudiated, pending });
  } catch (err) {
    next(err);
  }
}

async function getAuditEvents(req, res, next) {
  try {
    const { user, from, to, limit = 50 } = req.query;
    let sql = `SELECT * FROM life_claim.user_login_audit WHERE 1=1`;
    const params = [];
    if (user) { sql += ` AND USERNAME = ?`; params.push(user); }
    if (from) { sql += ` AND LOGIN_AT >= ?`; params.push(from); }
    if (to) { sql += ` AND LOGIN_AT <= ?`; params.push(to); }
    sql += ` ORDER BY LOGIN_AT DESC LIMIT ?`;
    params.push(parseInt(limit, 10));
    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function assignClaimAdmin(req, res, next) {
  try {
    const { claimNumber, assignee, role } = req.body;
    const modifiedBy = req.user?.username || 'system';
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    await claim.update({ ASSIGNED_TO: assignee, ROLE: role || claim.ROLE, MODIFIED_BY: modifiedBy, MODIFIED_AT: new Date() });
    res.json({ message: 'Claim assigned', claimNumber, assignee });
  } catch (err) {
    next(err);
  }
}

async function getTrackedUsersStatus(req, res, next) {
  try {
    const results = await Promise.all(
      [...TRACKED_USERS].map(async (username) => ({
        username,
        active: await hasActiveSession({ username }),
      }))
    );
    res.json(results);
  } catch (err) {
    next(err);
  }
}

async function forceLogoutTrackedUser(req, res, next) {
  try {
    const { username } = req.body;
    await recordLogout({ username });
    await User.update({ current_session_id: null }, { where: { username } });
    logger.info(`Force logout: ${username} by admin ${req.user?.username}`);
    res.json({ message: `User ${username} force logged out` });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAuditLogs,
  getSystemStats,
  getSummary,
  getClaimsByStatus,
  getAllUsers,
  toggleUserActive,
  unlockUser,
  resetUserPassword,
  getRecentClaimsAdmin,
  getReportSummary,
  getAuditEvents,
  assignClaimAdmin,
  getTrackedUsersStatus,
  forceLogoutTrackedUser,
};
