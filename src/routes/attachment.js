const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/attachmentController');

const READ_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const DELETE_ROLES = ['admin', 'Senior Assessor', 'Operations'];

// GET attachments for a claim (from DB)
router.get('/claim/:claimNumber', authenticate, authorize(...READ_ROLES), ctrl.getAttachments);

// GET attachments from Alfresco folder directly
router.get('/folder/:folderId', authenticate, authorize(...READ_ROLES), ctrl.getAttachmentsByFolder);

// DELETE attachment from DB + Alfresco
router.delete('/:id', authenticate, authorize(...DELETE_ROLES), ctrl.deleteAttachment);

module.exports = router;
