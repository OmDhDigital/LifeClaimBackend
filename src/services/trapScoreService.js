const TrapScore = require('../models/TrapScore');
const Claim = require('../models/Claim');
const AgentRepudiationHistory = require('../models/AgentRepudiationHistory');
const SafeCity = require('../models/fraudPrevention/safeCity');
const SafePincode = require('../models/fraudPrevention/safePincode');
const { Op } = require('sequelize');
const logger = require('../config/logConfig');

// ─── Trap Score Calculation ───────────────────────────────────────────────────
// Scores are additive on a 0–100 scale. Each factor adds to the risk score.
//
// Factor                              Max Points
// ─────────────────────────────────── ──────────
// Policy age < 1 year                    25
// Policy age 1–3 years                   15
// Sum Assured > 50 Lakhs (HNI)           10
// Agent has prior repudiations           15
// Death city flagged as fraud zone       10
// Pincode flagged as fraud zone           5
// Early intimation (< 30 days of DOD)     5
// COVID claim (recent surge period)       5
// Occupation: high-risk category         10
// ─────────────────────────────────── ──────────
// Total possible                        100

async function computeTrapScore(claimNumber) {
  const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });
  if (!claim) throw Object.assign(new Error('Claim not found'), { status: 404 });

  let score = 0;
  const factors = [];

  // Policy age score
  const policyAgeYears = parseFloat(claim.POLICY_AGE || '0');
  if (policyAgeYears < 1) {
    score += 25;
    factors.push({ factor: 'Policy age < 1 year', points: 25 });
  } else if (policyAgeYears < 3) {
    score += 15;
    factors.push({ factor: 'Policy age 1–3 years', points: 15 });
  }

  // HNI — high SA
  // We can't know SA without external policy API here; use claim data if available
  if (claim.HNI_FLAG) {
    score += 10;
    factors.push({ factor: 'High Net Worth (HNI) flag', points: 10 });
  }

  // Agent repudiation history
  if (claim.ADVISOR_CODE) {
    const repudiationCount = await AgentRepudiationHistory.count({
      where: { AGENT_CODE: claim.ADVISOR_CODE },
    });
    if (repudiationCount > 0) {
      const pts = Math.min(repudiationCount * 5, 15);
      score += pts;
      factors.push({ factor: `Agent repudiation history (${repudiationCount} records)`, points: pts });
    }
  }

  // Fraud city / pincode
  if (claim.PLACE_OF_CLAIM) {
    const fraudCity = await SafeCity.findOne({
      where: {
        CITY_NAME: { [Op.like]: claim.PLACE_OF_CLAIM },
        FRAUD_FLAG: true,
      },
    });
    if (fraudCity) {
      score += 10;
      factors.push({ factor: `Death city flagged as fraud zone: ${claim.PLACE_OF_CLAIM}`, points: 10 });
    }
  }

  // COVID claim
  if (claim.COVID_DIAGNOSIS_DATE) {
    score += 5;
    factors.push({ factor: 'COVID-19 diagnosed claim', points: 5 });
  }

  // Early intimation (< 30 days from DOD to intimation)
  if (claim.DATE_OF_DEATH && claim.INTIMATION_DATE) {
    const dod = new Date(claim.DATE_OF_DEATH);
    const intDate = new Date(claim.INTIMATION_DATE);
    const daysDiff = Math.round((intDate - dod) / (1000 * 60 * 60 * 24));
    if (daysDiff < 30) {
      score += 5;
      factors.push({ factor: `Intimation within ${daysDiff} days of death`, points: 5 });
    }
  }

  // Occupation risk
  const HIGH_RISK_OCCUPATIONS = ['Mining', 'Construction', 'Armed Forces', 'Fisherman', 'Driver'];
  if (claim.OCC_CATEGORY && HIGH_RISK_OCCUPATIONS.some((o) => claim.OCC_CATEGORY.includes(o))) {
    score += 10;
    factors.push({ factor: `High-risk occupation: ${claim.OCC_CATEGORY}`, points: 10 });
  }

  score = Math.min(score, 100);

  logger.info(`Trap score computed for ${claimNumber}: ${score}`);
  return { claimNumber, score, factors };
}

// ─── Save computed trap score ─────────────────────────────────────────────────
async function saveComputedTrapScore(claimNumber, assessorUsername, assessorId) {
  const { score, factors } = await computeTrapScore(claimNumber);
  const remarks = factors.map((f) => `${f.factor} (+${f.points})`).join('; ');

  const record = await TrapScore.create({
    CLAIM_ID: claimNumber,
    TRAP_SCORE: score,
    TRAP_REMARKS: remarks,
    TRAP_SCORE_DATE: new Date(),
    ASSESSOR_NAME: assessorUsername || 'system',
    ASSESSOR_ID: assessorId ? String(assessorId) : null,
  });

  await Claim.update(
    { TRAP_SCORE: score },
    { where: { CLAIM_NUMBER: claimNumber } }
  );

  return { record, score, factors };
}

// ─── Get latest trap score ────────────────────────────────────────────────────
async function getLatestTrapScore(claimNumber) {
  return TrapScore.findOne({
    where: { CLAIM_ID: claimNumber },
    order: [['TRAP_SCORE_DATE', 'DESC']],
  });
}

// ─── Get score history ────────────────────────────────────────────────────────
async function getTrapScoreHistory(claimNumber) {
  return TrapScore.findAll({
    where: { CLAIM_ID: claimNumber },
    order: [['TRAP_SCORE_DATE', 'DESC']],
  });
}

module.exports = {
  computeTrapScore,
  saveComputedTrapScore,
  getLatestTrapScore,
  getTrapScoreHistory,
};
