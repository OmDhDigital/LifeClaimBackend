// Mounted at: /api/capsAddDetails, /api/case-search, /api/Assessment, /api/caseassignment
const express = require('express');
const router = express.Router();
const { authenticate } = require('../../middleware/authMiddleware');
const authorize = require('../../middleware/authorize');
const ctrl = require('../../controllers/capsAddDetailsController');

const ALL_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Operations'];
const ASSIGN_ROLES = ['admin', 'Senior Assessor', 'Operations'];

// ─── Case Search (/api/case-search) ──────────────────────────────────────────
router.get('/search', authenticate, authorize(...ALL_ROLES), ctrl.caseSearch);
router.get('/', authenticate, authorize(...ALL_ROLES), ctrl.caseSearch);

// ─── Sub-detail saves (/api/capsAddDetails) ───────────────────────────────────
router.post('/intimation/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveIntimationDetails);
router.put('/intimation/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveIntimationDetails);

router.post('/life-assured/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveLifeAssuredDetails);
router.put('/life-assured/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveLifeAssuredDetails);

router.post('/contact/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveContactDetails);
router.put('/contact/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveContactDetails);

router.post('/hospital/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveHospitalDetails);
router.put('/hospital/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveHospitalDetails);

router.post('/doctor/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveDoctorDetails);
router.put('/doctor/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveDoctorDetails);

router.post('/claimants/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveClaimantDetails);
router.put('/claimants/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveClaimantDetails);

router.post('/payees/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.savePayeeDetails);
router.put('/payees/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.savePayeeDetails);

// ─── IIB Enquiry ──────────────────────────────────────────────────────────────
router.get('/iib/:claimNumber', authenticate, authorize(...ALL_ROLES), ctrl.getIibEnquiry);
router.post('/iib/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveIibEnquiry);

// ─── Telecalling ─────────────────────────────────────────────────────────────
router.get('/telecalling/:claimNumber', authenticate, authorize(...ALL_ROLES), ctrl.getTelecalling);
router.post('/telecalling/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveTelecalling);

// ─── Priority Flags ───────────────────────────────────────────────────────────
router.get('/priority/:claimNumber', authenticate, authorize(...ALL_ROLES), ctrl.getPriorityFlags);
router.post('/priority/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.savePriorityFlag);

// ─── Case Triggers ────────────────────────────────────────────────────────────
router.get('/triggers/:claimNumber', authenticate, authorize(...ALL_ROLES), ctrl.getCaseTriggers);
router.post('/triggers/:claimNumber', authenticate, authorize(...WRITE_ROLES), ctrl.saveCaseTrigger);

// ─── Case Assignment (/api/caseassignment and /api/case-assignment) ──────────
router.patch('/assign/:claimNumber', authenticate, authorize(...ASSIGN_ROLES), ctrl.assignCase);
router.post('/assign/:claimNumber', authenticate, authorize(...ASSIGN_ROLES), ctrl.assignCase);

// POST /add — bulk/data case assignment (frontend: CaseAssignmentService)
router.post('/add', authenticate, authorize(...ASSIGN_ROLES), ctrl.addCaseAssignment);

module.exports = router;
