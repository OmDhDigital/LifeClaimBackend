const crypto = require('crypto');
const bcrypt = require('bcrypt');
const axios = require('axios');
const { signToken, verifyToken } = require('../util/jwtUtil');
const userDao = require('../dataAccess/userDao');
const auditLogService = require('./auditLogService');

const ALLOW_CAPTCHA_BYPASS = process.env.ALLOW_CAPTCHA_BYPASS === 'true';
const CLOSE_LOGOUT_GRACE_MS = parseInt(process.env.CLOSE_LOGOUT_GRACE_MS || '8000', 10);
const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET_KEY || '6LeIxAcTAAAAAGG-vFI1TnRWxMZNFuojJ4WifJWe';

const pendingCloseLogoutTimers = new Map();

async function verifyCaptcha(token) {
  if (ALLOW_CAPTCHA_BYPASS || process.env.NODE_ENV !== 'production') return true;

  try {
    const response = await axios.post(
      'https://www.google.com/recaptcha/api/siteverify',
      null,
      {
        params: { secret: RECAPTCHA_SECRET, response: token },
        timeout: 5000,
      }
    );
    return response.data.success;
  } catch (err) {
    if (err.code === 'ECONNABORTED') {
      const error = new Error('reCAPTCHA verification timed out');
      error.status = 503;
      throw error;
    }
    throw err;
  }
}

async function loginUser(username, password, captchaToken, requestMeta = {}) {
  if (!captchaToken && !ALLOW_CAPTCHA_BYPASS && process.env.NODE_ENV === 'production') {
    const err = new Error('reCAPTCHA token required');
    err.status = 400;
    throw err;
  }

  await verifyCaptcha(captchaToken);

  const user = await userDao.getUserByUsername(username);
  if (!user) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  if (user.lockout_until && new Date(user.lockout_until) > new Date()) {
    const remainingMs = new Date(user.lockout_until) - new Date();
    const err = new Error('Account is locked');
    err.status = 403;
    err.lockout = true;
    err.remainingMs = remainingMs;
    throw err;
  }

  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    const newAttempts = (user.failed_attempts || 0) + 1;
    if (newAttempts >= 5) {
      const lockoutUntil = new Date(Date.now() + 15 * 60 * 1000);
      await userDao.updateUser(user.id, { failed_attempts: newAttempts, lockout_until: lockoutUntil });
      const err = new Error('Too many failed attempts. Account locked for 15 minutes.');
      err.status = 403;
      err.lockout = true;
      err.remainingMs = 15 * 60 * 1000;
      throw err;
    }
    await userDao.updateUser(user.id, { failed_attempts: newAttempts });
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const sessionId = crypto.randomUUID();
  await userDao.updateUser(user.id, {
    failed_attempts: 0,
    lockout_until: null,
    current_session_id: sessionId,
  });

  const token = signToken({
    userId: user.id,
    username: user.username,
    roles: user.roles || [],
    sessionId,
  });

  await auditLogService.recordLogin({
    username: user.username,
    ipAddress: requestMeta.ipAddress,
    userAgent: requestMeta.userAgent,
  });

  return { token, user: { username: user.username, roles: user.roles || [] } };
}

async function logoutUser(userId) {
  const user = await userDao.getUserById(userId);
  if (!user) return;

  if (user.current_session_id && pendingCloseLogoutTimers.has(user.current_session_id)) {
    clearTimeout(pendingCloseLogoutTimers.get(user.current_session_id));
    pendingCloseLogoutTimers.delete(user.current_session_id);
  }

  await auditLogService.recordLogout({ username: user.username });
  await userDao.updateUser(userId, { current_session_id: null });
}

function scheduleLogoutOnCloseByToken(token) {
  try {
    const decoded = verifyToken(token);
    const { userId, sessionId } = decoded;

    if (pendingCloseLogoutTimers.has(sessionId)) return;

    const timer = setTimeout(() => {
      logoutUser(userId).catch(console.error);
      pendingCloseLogoutTimers.delete(sessionId);
    }, CLOSE_LOGOUT_GRACE_MS);

    pendingCloseLogoutTimers.set(sessionId, timer);
  } catch (err) {
    console.error('Failed to schedule logout on close:', err.message);
  }
}

async function authenticateUser(token) {
  const decoded = verifyToken(token);
  const user = await userDao.getUserById(decoded.userId);

  if (!user) {
    const err = new Error('User not found');
    err.status = 401;
    throw err;
  }

  if (decoded.sessionId && pendingCloseLogoutTimers.has(decoded.sessionId)) {
    clearTimeout(pendingCloseLogoutTimers.get(decoded.sessionId));
    pendingCloseLogoutTimers.delete(decoded.sessionId);
  }

  return { userId: user.id, username: user.username, roles: user.roles || [] };
}

module.exports = { loginUser, logoutUser, scheduleLogoutOnCloseByToken, authenticateUser };
