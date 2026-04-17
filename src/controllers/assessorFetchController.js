const User = require('../models/User');
const Claim = require('../models/Claim');
const { Op } = require('sequelize');
const db = require('../config/dbConfig');
const SystemAssessorRemark = require('../models/SystemAssessorRemark');
const DecisionSystem = require('../models/DecisionSystem');
const RiderDetailsTable = require('../models/RiderDetailsTable');

const ASSESSOR_ROLES = ['Assessor', 'Pre Assessor', 'Senior Assessor', 'Medical Assessor'];

async function getAssessors(req, res, next) {
  try {
    const { role } = req.query;

    const users = await User.findAll({
      where: { active: true },
      attributes: ['id', 'username', 'first_Name', 'last_Name', 'email', 'roles'],
    });

    const assessors = users
      .filter((u) => {
        const roles = u.roles || [];
        if (role) return roles.includes(role);
        return ASSESSOR_ROLES.some((r) => roles.includes(r));
      })
      .map((u) => ({
        id: u.id,
        username: u.username,
        fullName: `${u.first_Name} ${u.last_Name}`,
        email: u.email,
        roles: u.roles,
      }));

    res.json(assessors);
  } catch (err) {
    next(err);
  }
}

async function getAssessorByUsername(req, res, next) {
  try {
    const { username } = req.params;
    const user = await User.findOne({
      where: { username },
      attributes: ['id', 'username', 'first_Name', 'last_Name', 'email', 'roles'],
    });

    if (!user) return res.status(404).json({ message: 'Assessor not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
}

async function getAssessorWorkload(req, res, next) {
  try {
    const { username } = req.params;

    const [total, open] = await Promise.all([
      Claim.count({ where: { ASSESSMENT_USERNAME: username } }),
      Claim.count({
        where: {
          ASSESSMENT_USERNAME: username,
          STATUS: { [Op.notIn]: ['Closed', 'Repudiated', 'Paid', 'Withdrawn'] },
        },
      }),
    ]);

    res.json({ username, totalClaims: total, openClaims: open });
  } catch (err) {
    next(err);
  }
}

async function getDemogs(req, res, next) {
  try {
    const { claimNo } = req.params;
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNo } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const claimId = claim.CLAIM_ID;
    const [[intimation], [lifeAssured], [contact]] = await Promise.all([
      db.execute('SELECT * FROM intimation_details WHERE CLAIM_ID = ? LIMIT 1', [claimId]),
      db.execute('SELECT * FROM life_assured_details WHERE CLAIM_ID = ? LIMIT 1', [claimId]),
      db.execute('SELECT * FROM contact_details WHERE CLAIM_ID = ? LIMIT 1', [claimId]),
    ]);
    res.json({ claim, intimation: intimation[0] || null, lifeAssured: lifeAssured[0] || null, contact: contact[0] || null });
  } catch (err) {
    next(err);
  }
}

async function getRequirements(req, res, next) {
  try {
    const { claimNo } = req.params;
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNo } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const [rows] = await db.execute('SELECT * FROM requirements WHERE CLAIM_ID = ?', [claim.CLAIM_ID]);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getAssessment(req, res, next) {
  try {
    const { claimNo } = req.params;
    const [rows] = await db.execute('SELECT * FROM system_assessor_remark WHERE CLAIM_NUMBER = ?', [claimNo]);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getDecision(req, res, next) {
  try {
    const { claimNo } = req.params;
    const [rows] = await db.execute('SELECT * FROM decision_system WHERE CLAIM_NUMBER = ? LIMIT 1', [claimNo]);
    res.json(rows[0] || {});
  } catch (err) {
    next(err);
  }
}

async function getCalcAmt(req, res, next) {
  try {
    const { claimNo } = req.params;
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNo } });
    if (!claim) return res.status(404).json({ message: 'Claim not found' });
    const [riders] = await db.execute('SELECT * FROM rider_details_table WHERE CLAIM_NUMBER = ?', [claimNo]);
    res.json({ claim, riders });
  } catch (err) {
    next(err);
  }
}

module.exports = { getAssessors, getAssessorByUsername, getAssessorWorkload, getDemogs, getRequirements, getAssessment, getDecision, getCalcAmt };
