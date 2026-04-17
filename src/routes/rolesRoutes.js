const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const ctrl = require('../controllers/rolesController');

router.get('/', authenticate, ctrl.getRoles);
router.get('/:id', authenticate, ctrl.getRoleById);
router.post('/', authenticate, authorize('admin'), ctrl.createRole);
router.put('/:id', authenticate, authorize('admin'), ctrl.updateRole);
router.delete('/:id', authenticate, authorize('admin'), ctrl.deleteRole);

module.exports = router;
