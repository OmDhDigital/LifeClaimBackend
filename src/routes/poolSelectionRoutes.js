const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/poolSelectionController');

const POOL_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Operations'];
const ASSIGN_ROLES = ['admin', 'Senior Assessor', 'Operations'];

// GET unassigned pool
router.get('/', authenticate, authorize(...POOL_ROLES), ctrl.getPool);

// POST / — filter pool by role (frontend sends { role } in body)
router.post('/', authenticate, authorize(...POOL_ROLES), ctrl.getPoolByRole);

// Bulk assign (must be before /:claimNumber)
router.post('/bulk-assign', authenticate, authorize(...ASSIGN_ROLES), ctrl.bulkAssign);

// PATCH /:claimNumber — assign from pool (frontend sends { LoggedUser, role, checkboxValue })
router.patch('/:claimNumber', authenticate, authorize(...POOL_ROLES), ctrl.assignFromPool);

// Self-assign from pool
router.patch('/:claimNumber/self-assign', authenticate, authorize(...POOL_ROLES), ctrl.selfAssign);

module.exports = router;
