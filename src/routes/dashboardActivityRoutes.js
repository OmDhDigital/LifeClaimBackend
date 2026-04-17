const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/dashboardActivityController');

const ALL_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const ADMIN_ROLES = ['admin', 'Operations'];

// Personal/role-scoped stats
router.get('/stats', authenticate, authorize(...ALL_ROLES), ctrl.getDashboardStats);
router.get('/activity', authenticate, authorize(...ALL_ROLES), ctrl.getRecentActivity);
router.get('/activities', authenticate, authorize(...ALL_ROLES), ctrl.getRecentActivity);
router.get('/status-breakdown', authenticate, authorize(...ALL_ROLES), ctrl.getClaimsStatusBreakdown);

// Trend over time (last N days)
router.get('/trend', authenticate, authorize(...ALL_ROLES), ctrl.getClaimsTrend);

// Workload per assessor (admin/ops view)
router.get('/workload', authenticate, authorize(...ADMIN_ROLES), ctrl.getPendingByAssessor);

module.exports = router;
