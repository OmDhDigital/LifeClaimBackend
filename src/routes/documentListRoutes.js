const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/documentListController');

const READ_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const ADMIN_ROLES = ['admin'];

// GET document checklist (optionally filtered by ?claimType=)
router.get('/', authenticate, authorize(...READ_ROLES), ctrl.getDocumentList);
router.get('/:id', authenticate, authorize(...READ_ROLES), ctrl.getDocumentById);

// Admin-only CRUD for master document list
router.post('/', authenticate, authorize(...ADMIN_ROLES), ctrl.createDocument);
router.put('/:id', authenticate, authorize(...ADMIN_ROLES), ctrl.updateDocument);
router.delete('/:id', authenticate, authorize(...ADMIN_ROLES), ctrl.deleteDocument);

module.exports = router;
