const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/authMiddleware');
const ctrl = require('../controllers/countriesController');

router.get('/', authenticate, ctrl.getCountries);

module.exports = router;
