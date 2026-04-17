const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/uploadedDocumentController');

const READ_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const DELETE_ROLES = ['admin', 'Senior Assessor', 'Operations'];

// GET all uploaded docs for a claim
router.get('/claim/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getUploadedDocuments);

// GET all docs in a folder
router.get('/folder/:folderId', authenticate, authorize(...READ_ROLES), ctrl.getAllUploadedByFolder);

// GET single record
router.get('/:id', authenticate, authorize(...READ_ROLES), ctrl.getUploadedDocumentById);

// DELETE record (does NOT delete from Alfresco — use /api/attachment for that)
router.delete('/:id', authenticate, authorize(...DELETE_ROLES), ctrl.deleteUploadedDocument);

module.exports = router;
