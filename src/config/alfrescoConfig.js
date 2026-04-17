const axios = require('axios');
const logger = require('./logConfig');

const ALFRESCO_BASE_URL = process.env.alfresco_API_URL || 'http://localhost/alfresco/api/-default-/public/alfresco/versions/1/';
const DOCUMENT_VIEWER_IP = process.env.DOCUMENT_VIEWER_IP || 'localhost:8080';

const STORAGE_NODE_ID =
  process.env.ENVIRONMENT === 'DEVELOPMENT' || process.env.ENVIRONMENT1 === 'DEVELOPMENT'
    ? process.env.DEV_DOCUMENT_STORAGE_LOCATION || ''
    : process.env.PROD_DOCUMENT_STORAGE_LOCATION || '';

// ─── Ticket authentication ────────────────────────────────────────────────────

let cachedTicket = null;
let ticketExpiry = null;

async function getAlfrescoTicket(username = 'admin', password = 'admin') {
  if (cachedTicket && ticketExpiry && Date.now() < ticketExpiry) {
    return cachedTicket;
  }

  try {
    const response = await axios.post(
      `${ALFRESCO_BASE_URL}people/-me-/ticket`,
      { userId: username, password },
      { timeout: 10000 }
    );
    cachedTicket = response.data.entry.id;
    // Alfresco tickets are valid for ~1 hour; refresh every 50 minutes
    ticketExpiry = Date.now() + 50 * 60 * 1000;
    logger.info('Alfresco ticket obtained');
    return cachedTicket;
  } catch (err) {
    logger.error(`Failed to obtain Alfresco ticket: ${err.message}`);
    throw err;
  }
}

function buildAuthHeader(ticket) {
  const encoded = Buffer.from(`${ticket}:`).toString('base64');
  return { Authorization: `Basic ${encoded}` };
}

// ─── Node / folder helpers ────────────────────────────────────────────────────

async function getNodeChildren(nodeId, ticket) {
  const url = `${ALFRESCO_BASE_URL}nodes/${nodeId}/children`;
  const response = await axios.get(url, {
    headers: buildAuthHeader(ticket),
    timeout: 15000,
  });
  return response.data.list.entries;
}

async function getNodeContent(nodeId, ticket) {
  const url = `${ALFRESCO_BASE_URL}nodes/${nodeId}/content`;
  const response = await axios.get(url, {
    headers: buildAuthHeader(ticket),
    responseType: 'arraybuffer',
    timeout: 30000,
  });
  return response.data;
}

// ─── Document viewer URL builder ──────────────────────────────────────────────

function getDocumentViewerUrl(nodeId) {
  return `http://${DOCUMENT_VIEWER_IP}/documents/${nodeId}`;
}

module.exports = {
  ALFRESCO_BASE_URL,
  DOCUMENT_VIEWER_IP,
  STORAGE_NODE_ID,
  getAlfrescoTicket,
  buildAuthHeader,
  getNodeChildren,
  getNodeContent,
  getDocumentViewerUrl,
};
