const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/calculateAmountController');

const CALC_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];

// GET current calculated data for a claim
router.get('/:claimNumber', authenticate, authorize(...CALC_ROLES), ctrl.getCalculatedAmount);

// POST to compute/recalculate amount
router.post('/', authenticate, authorize(...CALC_ROLES), ctrl.calculateAmount);

module.exports = router;
