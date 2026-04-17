require('dotenv').config();
const session = require('express-session');
const Keycloak = require('keycloak-connect');

const MemoryStore = new session.MemoryStore();

const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'change-this-session-secret',
  resave: false,
  saveUninitialized: true,
  store: MemoryStore,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000,
  },
};

let keycloakInstance = null;

function getKeycloak() {
  if (!keycloakInstance) {
    const keycloakConfig = {
      realm: process.env.KEYCLOAK_REALM || 'life-claims',
      'auth-server-url': process.env.KEYCLOAK_URL || 'http://localhost:8080',
      resource: process.env.KEYCLOAK_CLIENT_ID || 'life-claims-frontend',
      'bearer-only': true,
      'ssl-required': 'external',
      credentials: {
        secret: process.env.KEYCLOAK_CLIENT_SECRET,
      },
    };

    keycloakInstance = new Keycloak({ store: MemoryStore }, keycloakConfig);
  }
  return keycloakInstance;
}

function hasAnyRole(roles) {
  return (token, request) => roles.some((role) => token.hasRealmRole(role));
}

module.exports = { getKeycloak, sessionConfig, hasAnyRole };
