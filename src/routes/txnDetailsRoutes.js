const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/txnDetailsController');

const TXN_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];

// GET /api/txn/policy/:policyNumber
router.get('/policy/:policyNumber', authenticate, authorize(...TXN_ROLES), ctrl.getTxnByPolicy);

// GET /api/txn/claim/:claimNumber
router.get('/claim/:claimNumber', authenticate, authorize(...TXN_ROLES), ctrl.getTxnByClaim);

// GET /api/txn/premium/:policyNumber
router.get('/premium/:policyNumber', authenticate, authorize(...TXN_ROLES), ctrl.getPremiumHistory);

module.exports = router;
