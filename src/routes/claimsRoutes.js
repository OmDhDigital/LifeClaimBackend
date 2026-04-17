const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/claimsController');

const CLAIM_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Pre Assessor'];
const ASSIGN_ROLES = ['admin', 'Senior Assessor', 'Operations'];

// List & search
router.get('/', authenticate, authorize(...CLAIM_ROLES), ctrl.getClaimsList);

// Get claims by username (must be before /:claimNumber)
router.get('/claimByUserName/:username', authenticate, authorize(...CLAIM_ROLES), ctrl.getClaimByUsername);

// Get by claim number
router.get('/:claimNumber', authenticate, authorize(...CLAIM_ROLES), ctrl.getClaimByNumber);

// Full details (all sub-records)
router.get('/:claimNumber/details', authenticate, authorize(...CLAIM_ROLES), ctrl.getClaimDetails);

// Update top-level claim fields
router.put('/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.updateClaim);
router.patch('/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.updateClaim);

// Status transition
router.patch(
  '/:claimNumber/status',
  authenticate,
  authorize('admin', 'Assessor', 'Senior Assessor', 'Approver', 'Operations'),
  ctrl.updateClaimStatus
);

// Assign claim
router.patch(
  '/:claimNumber/assign',
  authenticate,
  authorize(...ASSIGN_ROLES),
  ctrl.assignClaim
);

// Update a named sub-section (intimation, lifeAssured, contact, hospital, doctor)
router.put(
  '/:claimNumber/section/:section',
  authenticate,
  authorize(...WRITE_ROLES),
  ctrl.updateClaimSection
);

module.exports = router;
