const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/causeEventController');

const READ_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor'];

// Cause events
router.get('/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getCauseEvent);
router.post('/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveCauseEvent);
router.put('/event/:id', authenticate, authorize(...WRITE_ROLES), ctrl.updateCauseEvent);
router.delete('/event/:id', authenticate, authorize('admin', 'Senior Assessor'), ctrl.deleteCauseEvent);

// Established cause
router.get('/established/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getEstablishedCause);
router.post('/established/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveEstablishedCause);
router.put('/established/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveEstablishedCause);

module.exports = router;
