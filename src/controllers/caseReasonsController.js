const db = require('../config/dbConfig');

// Case reasons / repudiation reasons used across the claim workflow
const REPUDIATION_REASONS = [
  'Non-Disclosure of Material Fact',
  'Misrepresentation',
  'Policy Lapsed at Time of Death',
  'Suicide within 1 Year',
  'Exclusion Clause Applicable',
  'Fraudulent Claim',
  'Death due to War / Terrorism',
  'Death under the Influence of Alcohol/Drugs',
  'Death due to Hazardous Activity',
  'Claim outside policy coverage period',
  'Forged Documents Submitted',
  'Other',
];

const REQUIREMENT_REASONS = [
  'Original Death Certificate Pending',
  'Post Mortem Report Pending',
  'FIR / Police Report Pending',
  'Hospital Discharge Summary Pending',
  'Claim Form Incomplete',
  'Claimant KYC Pending',
  'Payee Bank Details Pending',
  'IIB Report Pending',
  'Income Proof Pending',
  'Occupation Proof Pending',
  'Investigation Report Pending',
  'Other',
];

const REFERRAL_REASONS = [
  'High Sum Assured (HNI)',
  'Early Claim',
  'Suspicious Circumstances',
  'Multiple Claims',
  'Agent Fraud History',
  'High Trap Score',
  'IIB Match Found',
  'Other',
];

async function getRepudiationReasons(req, res, next) {
  try {
    res.json(REPUDIATION_REASONS);
  } catch (err) {
    next(err);
  }
}

async function getRequirementReasons(req, res, next) {
  try {
    res.json(REQUIREMENT_REASONS);
  } catch (err) {
    next(err);
  }
}

async function getReferralReasons(req, res, next) {
  try {
    res.json(REFERRAL_REASONS);
  } catch (err) {
    next(err);
  }
}

async function getAllCaseReasons(req, res, next) {
  try {
    res.json({
      repudiationReasons: REPUDIATION_REASONS,
      requirementReasons: REQUIREMENT_REASONS,
      referralReasons: REFERRAL_REASONS,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getRepudiationReasons,
  getRequirementReasons,
  getReferralReasons,
  getAllCaseReasons,
};
