const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/historySearchController');

const ALL_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];

// GET /api/history-search?claimNumber=&status=&...
router.get('/', authenticate, authorize(...ALL_ROLES), ctrl.searchHistory);

// GET /api/history-search/claim/:claimNumber
router.get('/claim/:claimNumber', authenticate, authorize(...ALL_ROLES), ctrl.getStatusHistory);

// GET /api/history-search/policy/:policyNumber
router.get('/policy/:policyNumber', authenticate, authorize(...ALL_ROLES), ctrl.getStatusHistoryByPolicy);

module.exports = router;
