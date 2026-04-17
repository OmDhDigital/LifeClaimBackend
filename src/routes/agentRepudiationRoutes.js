const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/agentRepudiationController');

const READ_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Assessor', 'Senior Assessor'];

// Search
router.get('/search', authenticate, authorize(...READ_ROLES), ctrl.searchAgentRepudiation);

// By claim
router.get('/claim/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getAgentRepudiation);
router.post('/claim/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveAgentRepudiation);

// By agent
router.get('/agent/:agentCode', authenticate, authorize(...READ_ROLES), ctrl.getAgentHistory);

module.exports = router;
