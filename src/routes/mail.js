const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/mailController');

const MAIL_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Pre Assessor', 'Operations'];
const READ_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];

// Send requirement email
router.post('/requirement/:claimNumber', authenticate, authorize(...MAIL_ROLES), ctrl.sendRequirementEmail);

// Email history
router.get('/history/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getEmailHistory);

// SMS
router.get('/sms/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getSmsHistory);
router.post('/sms/:claimNumber', authenticate, authorize(...MAIL_ROLES), ctrl.saveSmsScript);

module.exports = router;
