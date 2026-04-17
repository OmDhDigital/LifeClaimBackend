const db = require('../config/dbConfig');

const TRACKED_USERS = new Set(['sujal', 'simran', 'kishor', 'kishore']);
const SESSION_TTL_MINUTES = parseInt(process.env.AUDIT_SESSION_TTL_MINUTES || '65', 10);

async function recordLogin({ username, ipAddress, userAgent }) {
  if (!TRACKED_USERS.has(username)) return;

  try {
    await db.execute(
      `INSERT INTO life_claim.user_login_audit (USERNAME, IP_ADDRESS, USER_AGENT, LOGIN_AT)
       VALUES (?, ?, ?, NOW())`,
      [username, ipAddress || null, userAgent || null]
    );
  } catch (err) {
    console.error('Failed to record login audit:', err.message);
  }
}

async function recordLogout({ username }) {
  if (!TRACKED_USERS.has(username)) return;

  try {
    await db.execute(
      `UPDATE life_claim.user_login_audit
       SET LOGOUT_AT = NOW()
       WHERE USERNAME = ? AND LOGOUT_AT IS NULL
       ORDER BY LOGIN_AT DESC
       LIMIT 1`,
      [username]
    );
  } catch (err) {
    console.error('Failed to record logout audit:', err.message);
  }
}

async function hasActiveSession({ username }) {
  if (!TRACKED_USERS.has(username)) return false;

  try {
    const [rows] = await db.execute(
      `SELECT LOGIN_AT FROM life_claim.user_login_audit
       WHERE USERNAME = ? AND LOGOUT_AT IS NULL
       AND LOGIN_AT >= DATE_SUB(NOW(), INTERVAL ? MINUTE)
       ORDER BY LOGIN_AT DESC LIMIT 1`,
      [username, SESSION_TTL_MINUTES]
    );
    return rows.length > 0;
  } catch (err) {
    console.error('Failed to check active session:', err.message);
    return false;
  }
}

async function closeStaleSessions({ username }) {
  if (!TRACKED_USERS.has(username)) return;

  try {
    await db.execute(
      `UPDATE life_claim.user_login_audit
       SET LOGOUT_AT = NOW()
       WHERE USERNAME = ? AND LOGOUT_AT IS NULL
       AND LOGIN_AT < DATE_SUB(NOW(), INTERVAL ? MINUTE)`,
      [username, SESSION_TTL_MINUTES]
    );
  } catch (err) {
    console.error('Failed to close stale sessions:', err.message);
  }
}

module.exports = { recordLogin, recordLogout, hasActiveSession, closeStaleSessions, TRACKED_USERS };
