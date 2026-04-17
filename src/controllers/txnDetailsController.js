const axios = require('axios');
const logger = require('../config/logConfig');

const TXN_SERVICE_URL = process.env.TXN_SERVICE_URL || `http://localhost:${process.env.TXN_PORT || 3003}`;
const TXN_TIMEOUT = 10000;

async function getTxnByPolicy(req, res, next) {
  try {
    const { policyNumber } = req.params;
    const response = await axios.get(`${TXN_SERVICE_URL}/txn/${policyNumber}`, {
      timeout: TXN_TIMEOUT,
    });
    res.json(response.data);
  } catch (err) {
    if (err.response?.status === 404) return res.status(404).json({ message: 'No transactions found' });
    if (err.code === 'ECONNREFUSED') {
      logger.warn(`Transaction service unreachable at ${TXN_SERVICE_URL}`);
      return res.status(503).json({ message: 'Transaction service unavailable' });
    }
    next(err);
  }
}

async function getTxnByClaim(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const response = await axios.get(`${TXN_SERVICE_URL}/txn/claim/${claimNumber}`, {
      timeout: TXN_TIMEOUT,
    });
    res.json(response.data);
  } catch (err) {
    if (err.response?.status === 404) return res.status(404).json({ message: 'No transactions found' });
    if (err.code === 'ECONNREFUSED') {
      logger.warn(`Transaction service unreachable at ${TXN_SERVICE_URL}`);
      return res.status(503).json({ message: 'Transaction service unavailable' });
    }
    next(err);
  }
}

async function getPremiumHistory(req, res, next) {
  try {
    const { policyNumber } = req.params;
    const response = await axios.get(`${TXN_SERVICE_URL}/txn/${policyNumber}/premium`, {
      timeout: TXN_TIMEOUT,
    });
    res.json(response.data);
  } catch (err) {
    if (err.code === 'ECONNREFUSED') return res.status(503).json({ message: 'Transaction service unavailable' });
    next(err);
  }
}

module.exports = { getTxnByPolicy, getTxnByClaim, getPremiumHistory };
