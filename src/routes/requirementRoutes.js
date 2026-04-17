const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const requirementService = require('../services/requirementService');

const READ_ROLES  = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Approver', 'Operations'];
const WRITE_ROLES = ['admin', 'Pre Assessor', 'Assessor', 'Senior Assessor', 'Medical Assessor', 'Operations'];
const ADMIN_ROLES = ['admin', 'Senior Assessor', 'Operations'];

// GET full requirement pack for a claim
router.get('/:claimNumber', authenticate, authorize(...READ_ROLES), async (req, res, next) => {
  try {
    const data = await requirementService.getRequirements(req.params.claimNumber);
    res.json(data);
  } catch (err) { next(err); }
});

// POST auto-generate requirements for a claim
router.post('/generate/:claimNumber', authenticate, authorize(...WRITE_ROLES), async (req, res, next) => {
  try {
    const { claimType } = req.body;
    if (!claimType) return res.status(400).json({ message: 'claimType is required' });
    const data = await requirementService.generateRequirements(
      req.params.claimNumber,
      claimType,
      req.user?.username
    );
    res.status(201).json(data);
  } catch (err) { next(err); }
});

// POST add a single ad-hoc requirement
router.post('/:claimNumber', authenticate, authorize(...WRITE_ROLES), async (req, res, next) => {
  try {
    const record = await requirementService.addRequirement(req.params.claimNumber, req.body);
    res.status(201).json(record);
  } catch (err) { next(err); }
});

// PATCH update single requirement status
router.patch('/item/:id', authenticate, authorize(...WRITE_ROLES), async (req, res, next) => {
  try {
    const { status, remarks } = req.body;
    if (!status) return res.status(400).json({ message: 'status is required' });
    const record = await requirementService.updateRequirementStatus(req.params.id, status, remarks);
    res.json(record);
  } catch (err) { next(err); }
});

// POST bulk-receive multiple requirements
router.post('/:claimNumber/bulk-receive', authenticate, authorize(...WRITE_ROLES), async (req, res, next) => {
  try {
    const { requirementIds } = req.body;
    if (!Array.isArray(requirementIds) || !requirementIds.length) {
      return res.status(400).json({ message: 'requirementIds array required' });
    }
    const result = await requirementService.bulkReceiveRequirements(req.params.claimNumber, requirementIds);
    res.json(result);
  } catch (err) { next(err); }
});

// POST record a physical requirement letter
router.post('/:claimNumber/letter', authenticate, authorize(...WRITE_ROLES), async (req, res, next) => {
  try {
    const record = await requirementService.recordRequirementLetter(req.params.claimNumber, req.body);
    res.status(201).json(record);
  } catch (err) { next(err); }
});

module.exports = router;
