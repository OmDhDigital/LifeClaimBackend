const axios = require('axios');
const logger = require('../config/logConfig');

// Policy data is fetched from an external policy administration system
const POLICY_API_BASE = process.env.POLICY_API_URL || 'http://localhost:8090/api/policy';
const POLICY_API_TIMEOUT = 15000;

async function getPolicyByNumber(req, res, next) {
  try {
    const { policyNumber } = req.params;
    if (!policyNumber) return res.status(400).json({ message: 'policyNumber is required' });

    const response = await axios.get(`${POLICY_API_BASE}/${policyNumber}`, {
      timeout: POLICY_API_TIMEOUT,
      headers: { Accept: 'application/json' },
    });

    res.json(response.data);
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ message: 'Policy not found' });
    }
    if (err.code === 'ECONNABORTED' || err.code === 'ECONNREFUSED') {
      logger.error(`Policy API unreachable: ${err.message}`);
      return res.status(503).json({ message: 'Policy service unavailable' });
    }
    next(err);
  }
}

async function searchPolicies(req, res, next) {
  try {
    const { policyNumber, laName, mobile, dob } = req.query;

    const params = {};
    if (policyNumber) params.policyNumber = policyNumber;
    if (laName) params.laName = laName;
    if (mobile) params.mobile = mobile;
    if (dob) params.dob = dob;

    const response = await axios.get(`${POLICY_API_BASE}/search`, {
      params,
      timeout: POLICY_API_TIMEOUT,
    });

    res.json(response.data);
  } catch (err) {
    if (err.code === 'ECONNABORTED' || err.code === 'ECONNREFUSED') {
      logger.error(`Policy search API unreachable: ${err.message}`);
      return res.status(503).json({ message: 'Policy service unavailable' });
    }
    next(err);
  }
}

async function getPolicyRiders(req, res, next) {
  try {
    const { policyNumber } = req.params;
    const response = await axios.get(`${POLICY_API_BASE}/${policyNumber}/riders`, {
      timeout: POLICY_API_TIMEOUT,
    });
    res.json(response.data);
  } catch (err) {
    if (err.response?.status === 404) return res.status(404).json({ message: 'Policy not found' });
    if (err.code === 'ECONNREFUSED') return res.status(503).json({ message: 'Policy service unavailable' });
    next(err);
  }
}

module.exports = { getPolicyByNumber, searchPolicies, getPolicyRiders };
