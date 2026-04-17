const authService = require('../services/authService');

async function login(req, res) {
  try {
    const { username, password } = req.body;
    const result = await authService.loginUser(username, password);
    res.json(result);
  } catch (err) {
    res.status(err.status || 401).json({
      message: err.message,
      lockout: err.lockout,
      remainingMs: err.remainingMs,
    });
  }
}

module.exports = { login };
