const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/adminController');

const ADMIN_ONLY = ['admin'];

// System stats & overviews
router.get('/stats', authenticate, authorize(...ADMIN_ONLY), ctrl.getSystemStats);
router.get('/summary', authenticate, authorize(...ADMIN_ONLY), ctrl.getSummary);
router.get('/claims-by-status', authenticate, authorize(...ADMIN_ONLY), ctrl.getClaimsByStatus);

// Recent claims & reports
router.get('/claims/recent', authenticate, authorize(...ADMIN_ONLY), ctrl.getRecentClaimsAdmin);
router.get('/reports/summary', authenticate, authorize(...ADMIN_ONLY), ctrl.getReportSummary);

// Claim assignment
router.post('/claims/assign', authenticate, authorize(...ADMIN_ONLY), ctrl.assignClaimAdmin);

// Audit logs (audit/tracked-users and audit/force-logout must be before /audit to avoid conflicts)
router.get('/audit/tracked-users', authenticate, authorize(...ADMIN_ONLY), ctrl.getTrackedUsersStatus);
router.post('/audit/force-logout', authenticate, authorize(...ADMIN_ONLY), ctrl.forceLogoutTrackedUser);
router.get('/audit', authenticate, authorize(...ADMIN_ONLY), ctrl.getAuditEvents);
router.get('/audit-logs', authenticate, authorize(...ADMIN_ONLY), ctrl.getAuditLogs);

// User management
router.get('/users', authenticate, authorize(...ADMIN_ONLY), ctrl.getAllUsers);
router.patch('/users/:id/toggle-active', authenticate, authorize(...ADMIN_ONLY), ctrl.toggleUserActive);
router.patch('/users/:id/unlock', authenticate, authorize(...ADMIN_ONLY), ctrl.unlockUser);
router.patch('/users/:id/reset-password', authenticate, authorize(...ADMIN_ONLY), ctrl.resetUserPassword);

module.exports = router;
