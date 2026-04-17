const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/policyController');

router.get('/search', authenticate, ctrl.searchPolicies);
router.get('/:policyNumber', authenticate, ctrl.getPolicyByNumber);
router.get('/:policyNumber/riders', authenticate, ctrl.getPolicyRiders);

module.exports = router;
