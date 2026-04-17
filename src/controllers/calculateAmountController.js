const Claim = require('../models/Claim');
const RiderDetailsTable = require('../models/RiderDetailsTable');
const logger = require('../config/logConfig');

// ─── Claim amount calculation rules ──────────────────────────────────────────
// Base payout = Sum Assured from policy (passed in request)
// Rider payouts added based on rider decision and ADBR flag
// Early claim deduction: if policy age < 3 years → 20% deduction on base
// If COVID claim → no deduction
// HNI threshold: SA > 50,00,000 → HNI flag

async function calculateAmount(req, res, next) {
  try {
    const {
      claimNumber,
      sumAssured,
      riderDetails = [],
      policyAgeYears,
      claimType,
      deathFlag,
      adbrFlag,
      covidClaim,
    } = req.body;

    if (!sumAssured || sumAssured <= 0) {
      return res.status(400).json({ message: 'sumAssured must be a positive number' });
    }

    let baseAmount = parseFloat(sumAssured);
    let deductionPercent = 0;
    let deductionReason = null;

    // Early claim deduction (< 3 years)
    if (policyAgeYears !== undefined && policyAgeYears < 3 && !covidClaim) {
      deductionPercent = 20;
      deductionReason = 'Early claim (policy age < 3 years)';
    }

    const deductionAmount = (baseAmount * deductionPercent) / 100;
    const netBase = baseAmount - deductionAmount;

    // Riders
    let riderTotal = 0;
    const riderBreakdown = [];

    const savedRiders = claimNumber
      ? await RiderDetailsTable.findAll({ where: { CLAIM_NUMBER: claimNumber } })
      : [];

    const ridersToProcess = riderDetails.length ? riderDetails : savedRiders;

    for (const rider of ridersToProcess) {
      const decision = rider.RIDER_DECISION || rider.riderDecision;
      const amount = parseFloat(rider.RIDER_SUM_ASSURED || rider.riderSumAssured || 0);

      if (decision === 'Approved' || decision === 'Payable') {
        riderTotal += amount;
        riderBreakdown.push({
          riderCode: rider.RIDER_CODE || rider.riderCode,
          riderName: rider.RIDER_NAME || rider.riderName,
          amount,
          decision,
        });
      }
    }

    // ADBR (Accidental Death Benefit Rider) — double the base if flagged
    let adbrAmount = 0;
    if (adbrFlag && deathFlag && claimType === 'Death') {
      adbrAmount = baseAmount;
    }

    const totalPayable = netBase + riderTotal + adbrAmount;

    const hniFlag = sumAssured > 5000000;

    // Persist updated rider decisions if claimNumber provided
    if (claimNumber && riderDetails.length) {
      for (const r of riderDetails) {
        await RiderDetailsTable.update(
          { RIDER_DECISION: r.riderDecision },
          { where: { CLAIM_NUMBER: claimNumber, RIDER_CODE: r.riderCode } }
        );
      }

      await Claim.update(
        { ADBR_FLAG: adbrFlag || false, HNI_FLAG: hniFlag },
        { where: { CLAIM_NUMBER: claimNumber } }
      );
    }

    logger.info(`Amount calculated for claim ${claimNumber || 'adhoc'}: ₹${totalPayable}`);

    res.json({
      claimNumber: claimNumber || null,
      sumAssured: baseAmount,
      deductionPercent,
      deductionAmount,
      deductionReason,
      netBase,
      riderTotal,
      riderBreakdown,
      adbrAmount,
      totalPayable,
      hniFlag,
    });
  } catch (err) {
    next(err);
  }
}

async function getCalculatedAmount(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const riders = await RiderDetailsTable.findAll({ where: { CLAIM_NUMBER: claimNumber } });
    const claim = await Claim.findOne({ where: { CLAIM_NUMBER: claimNumber } });

    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    res.json({ claim, riders });
  } catch (err) {
    next(err);
  }
}

module.exports = { calculateAmount, getCalculatedAmount };
