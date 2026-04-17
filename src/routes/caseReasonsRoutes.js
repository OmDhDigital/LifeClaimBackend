const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/caseReasonsController');

router.get('/', authenticate, ctrl.getAllCaseReasons);
router.get('/repudiation', authenticate, ctrl.getRepudiationReasons);
router.get('/requirement', authenticate, ctrl.getRequirementReasons);
router.get('/referral', authenticate, ctrl.getReferralReasons);

module.exports = router;
