const express = require('express');
const router = express.Router();
const authService = require('../services/authService');
const { authenticate } = require('../middleware/authMiddleware');
const authorize = require('../middleware/authorize');
const userController = require('../controllers/userController');
const { getKeycloak } = require('../middleware/keycloak');

const keycloak = getKeycloak();

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password, captchaToken } = req.body;
    const requestMeta = {
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.headers['user-agent'],
    };
    const result = await authService.loginUser(username, password, captchaToken, requestMeta);
    res
      .cookie('token', result.token, { httpOnly: true, secure: process.env.NODE_ENV === 'production' })
      .json(result);
  } catch (err) {
    res.status(err.status || 500).json({
      message: err.message,
      lockout: err.lockout,
      remainingMs: err.remainingMs,
    });
  }
});

// Logout
router.post('/logout', authenticate, async (req, res) => {
  try {
    await authService.logoutUser(req.user.userId);
    res.clearCookie('token').json({ success: true, message: 'Logged out' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Tab-close logout
router.post('/logout-on-close', authenticate, (req, res) => {
  const token = req.cookies?.token || req.headers['authorization']?.replace('Bearer ', '');
  if (token) authService.scheduleLogoutOnCloseByToken(token);
  res.sendStatus(204);
});

// User CRUD
router.get('/user/:id', keycloak.protect(), userController.getUserByUsername);
router.get('/user', authenticate, authorize('admin'), userController.getUsers);
router.post('/user', authenticate, authorize('admin'), userController.createUser);
router.put('/user/:id', authenticate, authorize('admin'), userController.updateUser);
router.delete('/user/:id', authenticate, authorize('admin'), userController.deleteUser);

module.exports = router;
