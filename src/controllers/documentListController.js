const DocumentList = require('../models/documentList');

async function getDocumentList(req, res, next) {
  try {
    const { claimType } = req.query;
    const where = {};
    if (claimType) where.CLAIM_TYPE = claimType;

    const docs = await DocumentList.findAll({ where, order: [['DOCUMENT_TYPE', 'ASC'], ['DOCUMENT_NAME', 'ASC']] });
    res.json(docs);
  } catch (err) {
    next(err);
  }
}

async function getDocumentById(req, res, next) {
  try {
    const doc = await DocumentList.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
}

async function createDocument(req, res, next) {
  try {
    const { documentName, documentType, claimType, mandatory, description } = req.body;
    const doc = await DocumentList.create({
      DOCUMENT_NAME: documentName,
      DOCUMENT_TYPE: documentType || null,
      CLAIM_TYPE: claimType || null,
      MANDATORY: mandatory || false,
      DESCRIPTION: description || null,
    });
    res.status(201).json(doc);
  } catch (err) {
    next(err);
  }
}

async function updateDocument(req, res, next) {
  try {
    const doc = await DocumentList.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    await doc.update(req.body);
    res.json(doc);
  } catch (err) {
    next(err);
  }
}

async function deleteDocument(req, res, next) {
  try {
    const doc = await DocumentList.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    await doc.destroy();
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}

module.exports = { getDocumentList, getDocumentById, createDocument, updateDocument, deleteDocument };
