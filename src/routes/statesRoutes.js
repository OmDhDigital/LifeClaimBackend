const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/statesController');

router.get('/', authenticate, ctrl.getStates);

module.exports = router;
