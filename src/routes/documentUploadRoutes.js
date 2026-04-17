const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const { uploadSingle, handleUploadError } = require('../config/multerConfig');
const ctrl = require('../controllers/documentUploadController');

const UPLOAD_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Operations'];
const READ_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];

// POST /api/upload  — upload a single file to Alfresco
router.post(
  '/',
  authenticate,
  authorize(...UPLOAD_ROLES),
  uploadSingle,
  handleUploadError,
  ctrl.uploadDocument
);

// GET /api/document/content/:nodeId  — stream file from Alfresco
router.get('/content/:nodeId', authenticate, authorize(...READ_ROLES), ctrl.getDocumentContent);

// GET /api/document/meta/:nodeId  — Alfresco node metadata
router.get('/meta/:nodeId', authenticate, authorize(...READ_ROLES), ctrl.getDocumentMetadata);

module.exports = router;
