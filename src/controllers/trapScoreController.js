const TrapScore = require('../models/TrapScore');
const Claim = require('../models/Claim');
const logger = require('../config/logConfig');

async function getTrapScore(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const scores = await TrapScore.findAll({
      where: { CLAIM_ID: claimNumber },
      order: [['TRAP_SCORE_DATE', 'DESC']],
    });
    res.json(scores);
  } catch (err) {
    next(err);
  }
}

async function saveTrapScore(req, res, next) {
  try {
    const {
      claimNumber,
      trapScore,
      trapRemarks,
      trapScoreDate,
    } = req.body;

    const assessorName = req.user?.username || 'system';
    const assessorId = req.user?.userId || null;

    const record = await TrapScore.create({
      CLAIM_ID: claimNumber,
      TRAP_SCORE: trapScore,
      TRAP_REMARKS: trapRemarks || null,
      TRAP_SCORE_DATE: trapScoreDate || new Date(),
      ASSESSOR_NAME: assessorName,
      ASSESSOR_ID: assessorId ? String(assessorId) : null,
    });

    // Sync score back to claims table
    await Claim.update(
      { TRAP_SCORE: trapScore },
      { where: { CLAIM_NUMBER: claimNumber } }
    );

    logger.info(`Trap score saved for claim ${claimNumber}: ${trapScore}`);
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function updateTrapScore(req, res, next) {
  try {
    const { id } = req.params;
    const record = await TrapScore.findByPk(id);
    if (!record) return res.status(404).json({ message: 'Trap score record not found' });

    await record.update(req.body);
    res.json(record);
  } catch (err) {
    next(err);
  }
}

module.exports = { getTrapScore, saveTrapScore, updateTrapScore };
