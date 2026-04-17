const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/registerClaimController');

// POST /api/register-claim
// Roles: any authenticated user with claim registration rights
router.post(
  '/',
  authenticate,
  authorize('admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Branch User', 'Operations'),
  ctrl.registerClaim
);

module.exports = router;
