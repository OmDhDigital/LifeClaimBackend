const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/assessmentQuestionsController');

const READ_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Assessor', 'Senior Assessor', 'Medical Assessor'];

// Assessment questions
router.get('/questions/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getAssessmentQuestions);
router.post('/questions/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveAssessmentQuestions);

// Assessor remarks
router.get('/remarks/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getAssessorRemarks);
router.post('/remarks/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveAssessorRemark);

// System remarks (read-only for non-admin)
router.get('/system-remarks/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getSystemRemarks);

// Eagle screen
router.get('/eagle/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getEagleScreen);
router.post('/eagle/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveEagleScreen);
router.put('/eagle/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveEagleScreen);

module.exports = router;
