const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/trapScoreController');

const READ_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor'];

// GET /api/trap-score/:claimNumber
router.get('/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getTrapScore);

// POST /api/trap-score
router.post('/', authenticate, authorize(...WRITE_ROLES), ctrl.saveTrapScore);

// PUT /api/trap-score/:id
router.put('/:id', authenticate, authorize(...WRITE_ROLES), ctrl.updateTrapScore);

module.exports = router;
