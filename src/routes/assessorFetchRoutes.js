const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/assessorFetchController');

const READ_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];

// GET all assessors (optionally filtered by ?role=)
router.get('/', authenticate, authorize(...READ_ROLES), ctrl.getAssessors);

// Claim data routes (must be before /:username to avoid conflicts)
router.get('/demogs/:claimNo', authenticate, authorize(...READ_ROLES), ctrl.getDemogs);
router.get('/require/:claimNo', authenticate, authorize(...READ_ROLES), ctrl.getRequirements);
router.get('/assess/:claimNo', authenticate, authorize(...READ_ROLES), ctrl.getAssessment);
router.get('/decision/:claimNo', authenticate, authorize(...READ_ROLES), ctrl.getDecision);
router.get('/calcAmt/:claimNo', authenticate, authorize(...READ_ROLES), ctrl.getCalcAmt);

// GET assessor workload summary
router.get('/:username/workload', authenticate, authorize(...READ_ROLES), ctrl.getAssessorWorkload);

// GET assessor by username
router.get('/:username', authenticate, authorize(...READ_ROLES), ctrl.getAssessorByUsername);

module.exports = router;
