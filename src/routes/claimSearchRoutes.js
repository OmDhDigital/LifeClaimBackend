const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/claimSearchController');

const ALL_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];

// GET /api/claim-search?claimNumber=&policyId=&status=&...
router.get('/', authenticate, authorize(...ALL_ROLES), ctrl.searchClaims);

// POST /api/claim-search — search with body params
router.post('/', authenticate, authorize(...ALL_ROLES), ctrl.searchClaimsByBody);

// POST /api/claim-search/update-ass — update assessor
router.post('/update-ass', authenticate, authorize(...ALL_ROLES), ctrl.updateAssessor);

// POST /api/claim-search/update-ver — update verifier
router.post('/update-ver', authenticate, authorize(...ALL_ROLES), ctrl.updateVerifier);

// GET /api/claim-search/policy/:policyId
router.get('/policy/:policyId', authenticate, authorize(...ALL_ROLES), ctrl.searchClaimsByPolicy);

module.exports = router;
