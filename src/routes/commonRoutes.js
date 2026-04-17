const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/commonController');

router.get('/config', authenticate, ctrl.getAppConfig);
router.get('/claim-types', authenticate, ctrl.getClaimTypes);
router.get('/claim-statuses', authenticate, ctrl.getClaimStatuses);
router.get('/cause-of-death', authenticate, ctrl.getCauseOfDeathOptions);
router.get('/relation-types', authenticate, ctrl.getRelationTypes);
router.get('/decision-options', authenticate, ctrl.getDecisionOptions);
router.get('/intimation-modes', authenticate, ctrl.getIntimationModes);
router.get('/document-status-options', authenticate, ctrl.getDocumentStatusOptions);
router.get('/branches', authenticate, ctrl.getBranchList);
router.get('/zones', authenticate, ctrl.getZoneRegionList);

module.exports = router;
