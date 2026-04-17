const FormData = require('form-data');
const axios = require('axios');
const UploadedDocuments = require('../models/UploadedDocuments');
const { getAlfrescoTicket, ALFRESCO_BASE_URL, STORAGE_NODE_ID } = require('../config/alfrescoConfig');
const logger = require('../config/logConfig');

async function uploadDocument(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file provided' });

    const { claimNumber, documentType, folderId } = req.body;
    if (!claimNumber) return res.status(400).json({ message: 'claimNumber is required' });

    const uploadedBy = req.user?.username || 'system';
    const ticket = await getAlfrescoTicket();
    const encoded = Buffer.from(`${ticket}:`).toString('base64');

    const targetNodeId = folderId || STORAGE_NODE_ID;
    if (!targetNodeId) {
      return res.status(500).json({ message: 'Document storage location not configured' });
    }

    const form = new FormData();
    form.append('filedata', req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });
    form.append('name', req.file.originalname);
    form.append('nodeType', 'cm:content');
    form.append('relativePath', claimNumber);

    const uploadRes = await axios.post(
      `${ALFRESCO_BASE_URL}nodes/${targetNodeId}/children`,
      form,
      {
        headers: {
          ...form.getHeaders(),
          Authorization: `Basic ${encoded}`,
        },
        timeout: 60000,
      }
    );

    const nodeId = uploadRes.data.entry.id;

    const record = await UploadedDocuments.create({
      CLAIM_NUMBER: claimNumber,
      FILE_NAME: req.file.originalname,
      DOCUMENT_TYPE: documentType || null,
      FOLDER_ID: targetNodeId,
      NODE_ID: nodeId,
      UPLOADED_BY: uploadedBy,
      UPLOADED_AT: new Date(),
    });

    logger.info(`Document uploaded for claim ${claimNumber}: ${req.file.originalname} (node: ${nodeId})`);
    res.status(201).json({ message: 'Upload successful', nodeId, record });
  } catch (err) {
    if (err.response) {
      logger.error(`Alfresco upload error: ${err.response.status} ${JSON.stringify(err.response.data)}`);
      return res.status(502).json({ message: 'Document upload to DMS failed', detail: err.response.data });
    }
    next(err);
  }
}

async function getDocumentContent(req, res, next) {
  try {
    const { nodeId } = req.params;
    const ticket = await getAlfrescoTicket();
    const encoded = Buffer.from(`${ticket}:`).toString('base64');

    const response = await axios.get(`${ALFRESCO_BASE_URL}nodes/${nodeId}/content`, {
      headers: { Authorization: `Basic ${encoded}` },
      responseType: 'stream',
      timeout: 30000,
    });

    res.setHeader('Content-Type', response.headers['content-type'] || 'application/octet-stream');
    res.setHeader('Content-Disposition', response.headers['content-disposition'] || `attachment; filename="${nodeId}"`);
    response.data.pipe(res);
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ message: 'Document not found in DMS' });
    }
    next(err);
  }
}

async function getDocumentMetadata(req, res, next) {
  try {
    const { nodeId } = req.params;
    const ticket = await getAlfrescoTicket();
    const encoded = Buffer.from(`${ticket}:`).toString('base64');

    const response = await axios.get(`${ALFRESCO_BASE_URL}nodes/${nodeId}`, {
      headers: { Authorization: `Basic ${encoded}` },
      timeout: 10000,
    });

    res.json(response.data.entry);
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ message: 'Node not found' });
    }
    next(err);
  }
}

module.exports = { uploadDocument, getDocumentContent, getDocumentMetadata };
