const ClaimsQuestions = require('../models/ClaimsQuestions');
const SystemAssessorRemark = require('../models/SystemAssessorRemark');
const SystemRemark = require('../models/SystemRemark');
const EagleScreen = require('../models/EagleScreen');
const logger = require('../config/logConfig');

async function getAssessmentQuestions(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const questions = await ClaimsQuestions.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['ID', 'ASC']],
    });
    res.json(questions);
  } catch (err) {
    next(err);
  }
}

async function saveAssessmentQuestions(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { questions } = req.body;

    if (!Array.isArray(questions)) {
      return res.status(400).json({ message: 'questions must be an array' });
    }

    // Upsert each question by QUESTION_CODE
    const results = [];
    for (const q of questions) {
      const [record, created] = await ClaimsQuestions.findOrCreate({
        where: { CLAIM_NUMBER: claimNumber, QUESTION_CODE: q.questionCode },
        defaults: {
          CLAIM_NUMBER: claimNumber,
          QUESTION_CODE: q.questionCode,
          QUESTION_TEXT: q.questionText || null,
          ANSWER: q.answer || null,
          REMARKS: q.remarks || null,
        },
      });

      if (!created) {
        await record.update({
          ANSWER: q.answer || null,
          REMARKS: q.remarks || null,
        });
      }

      results.push(record);
    }

    res.json({ message: 'Questions saved', count: results.length });
  } catch (err) {
    next(err);
  }
}

async function getAssessorRemarks(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const remarks = await SystemAssessorRemark.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['REMARK_DATE', 'DESC']],
    });
    res.json(remarks);
  } catch (err) {
    next(err);
  }
}

async function saveAssessorRemark(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { remark, remarkType } = req.body;
    const remarkBy = req.user?.username || 'system';

    const record = await SystemAssessorRemark.create({
      CLAIM_NUMBER: claimNumber,
      REMARK: remark,
      REMARK_DATE: new Date(),
      REMARK_BY: remarkBy,
      REMARK_TYPE: remarkType || 'General',
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function getSystemRemarks(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const remarks = await SystemRemark.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['REMARK_DATE', 'DESC']],
    });
    res.json(remarks);
  } catch (err) {
    next(err);
  }
}

async function getEagleScreen(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const eagle = await EagleScreen.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    res.json(eagle || {});
  } catch (err) {
    next(err);
  }
}

async function saveEagleScreen(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { eagleScore, eagleRemarks, eagleDecision } = req.body;

    const existing = await EagleScreen.findOne({ where: { CLAIM_NUMBER: claimNumber } });
    if (existing) {
      await existing.update({
        EAGLE_SCORE: eagleScore,
        EAGLE_REMARKS: eagleRemarks || null,
        EAGLE_DECISION: eagleDecision || null,
        EAGLE_DATE: new Date(),
      });
      return res.json(existing);
    }

    const record = await EagleScreen.create({
      CLAIM_NUMBER: claimNumber,
      EAGLE_SCORE: eagleScore,
      EAGLE_REMARKS: eagleRemarks || null,
      EAGLE_DECISION: eagleDecision || null,
      EAGLE_DATE: new Date(),
    });

    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAssessmentQuestions,
  saveAssessmentQuestions,
  getAssessorRemarks,
  saveAssessorRemark,
  getSystemRemarks,
  getEagleScreen,
  saveEagleScreen,
};
