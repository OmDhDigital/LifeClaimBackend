const UploadedDocuments = require('../models/UploadedDocuments');
const { getAlfrescoTicket, ALFRESCO_BASE_URL } = require('../config/alfrescoConfig');
const axios = require('axios');
const logger = require('../config/logConfig');

async function getAttachments(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const { documentType } = req.query;

    const where = { CLAIM_NUMBER: claimNumber };
    if (documentType) where.DOCUMENT_TYPE = documentType;

    const docs = await UploadedDocuments.findAll({
      where,
      order: [['UPLOADED_AT', 'DESC']],
    });

    res.json(docs);
  } catch (err) {
    next(err);
  }
}

async function getAttachmentsByFolder(req, res, next) {
  try {
    const { folderId } = req.params;

    const ticket = await getAlfrescoTicket();
    const encoded = Buffer.from(`${ticket}:`).toString('base64');

    const response = await axios.get(`${ALFRESCO_BASE_URL}nodes/${folderId}/children`, {
      headers: { Authorization: `Basic ${encoded}` },
      params: { maxItems: 100, skipCount: 0 },
      timeout: 15000,
    });

    const items = response.data.list.entries.map((e) => ({
      nodeId: e.entry.id,
      name: e.entry.name,
      mimeType: e.entry.content?.mimeType,
      sizeInBytes: e.entry.content?.sizeInBytes,
      createdAt: e.entry.createdAt,
      modifiedAt: e.entry.modifiedAt,
    }));

    res.json(items);
  } catch (err) {
    if (err.response?.status === 404) {
      return res.status(404).json({ message: 'Folder not found in DMS' });
    }
    logger.error(`getAttachmentsByFolder error: ${err.message}`);
    next(err);
  }
}

async function deleteAttachment(req, res, next) {
  try {
    const { id } = req.params;

    const doc = await UploadedDocuments.findByPk(id);
    if (!doc) return res.status(404).json({ message: 'Attachment record not found' });

    if (doc.NODE_ID) {
      try {
        const ticket = await getAlfrescoTicket();
        const encoded = Buffer.from(`${ticket}:`).toString('base64');
        await axios.delete(`${ALFRESCO_BASE_URL}nodes/${doc.NODE_ID}`, {
          headers: { Authorization: `Basic ${encoded}` },
          timeout: 10000,
        });
      } catch (alfErr) {
        logger.warn(`Could not delete DMS node ${doc.NODE_ID}: ${alfErr.message}`);
      }
    }

    await doc.destroy();
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}

module.exports = { getAttachments, getAttachmentsByFolder, deleteAttachment };
