const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/fraudPreventionController');

const READ_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Operations'];

// Lookup checks
router.get('/check-city', authenticate, authorize(...READ_ROLES), ctrl.checkCity);
router.get('/check-pincode', authenticate, authorize(...READ_ROLES), ctrl.checkPincode);

// Master list reads
router.get('/cities', authenticate, authorize(...READ_ROLES), ctrl.getSafeCities);
router.get('/pincodes', authenticate, authorize(...READ_ROLES), ctrl.getSafePincodes);

// Master list writes (admin/ops only)
router.post('/cities', authenticate, authorize(...WRITE_ROLES), ctrl.addSafeCity);
router.post('/pincodes', authenticate, authorize(...WRITE_ROLES), ctrl.addSafePincode);

// Full fraud check for a claim
router.get('/check/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.runFraudCheck);

module.exports = router;
