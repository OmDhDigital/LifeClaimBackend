const express = require('express');
const router = express.Router();
const authService = require('../services/authService');

router.post('/authenticate', async (req, res) => {
  try {
    const token =
      req.body.token ||
      req.cookies?.token ||
      req.headers['authorization']?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const user = await authService.authenticateUser(token);
    res.json({ message: 'Authenticated', user: { username: user.username, roles: user.roles } });
  } catch (err) {
    res.status(401).json({ message: err.message || 'Authentication failed' });
  }
});

module.exports = router;
