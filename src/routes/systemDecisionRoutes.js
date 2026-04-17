const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/systemDecisionController');

const READ_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const ACCESSOR_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor'];
const VERIFIER_ROLES = ['admin', 'Approver', 'Senior Assessor'];
const SYSTEM_ROLES = ['admin', 'Operations'];

// GET all decision data for a claim
router.get('/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getSystemDecision);

// POST/PUT system decision
router.post('/system/:claimNumber', authenticate, authorize(...SYSTEM_ROLES), ctrl.saveSystemDecision);
router.put('/system/:claimNumber', authenticate, authorize(...SYSTEM_ROLES), ctrl.saveSystemDecision);

// POST accessor decision
router.post('/accessor/:claimNumber', authenticate, authorize(...ACCESSOR_ROLES), ctrl.saveAccessorDecision);

// POST/PUT verification decision
router.post('/verification/:claimNumber', authenticate, authorize(...VERIFIER_ROLES), ctrl.saveVerificationDecision);
router.put('/verification/:claimNumber', authenticate, authorize(...VERIFIER_ROLES), ctrl.saveVerificationDecision);

module.exports = router;
