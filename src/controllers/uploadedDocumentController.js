const UploadedDocuments = require('../models/UploadedDocuments');

async function getUploadedDocuments(req, res, next) {
  try {
    const { claimNumber } = req.params;
    const docs = await UploadedDocuments.findAll({
      where: { CLAIM_NUMBER: claimNumber },
      order: [['UPLOADED_AT', 'DESC']],
    });
    res.json(docs);
  } catch (err) {
    next(err);
  }
}

async function getUploadedDocumentById(req, res, next) {
  try {
    const doc = await UploadedDocuments.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document record not found' });
    res.json(doc);
  } catch (err) {
    next(err);
  }
}

async function deleteUploadedDocument(req, res, next) {
  try {
    const doc = await UploadedDocuments.findByPk(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document record not found' });
    await doc.destroy();
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}

async function getAllUploadedByFolder(req, res, next) {
  try {
    const { folderId } = req.params;
    const docs = await UploadedDocuments.findAll({
      where: { FOLDER_ID: folderId },
      order: [['UPLOADED_AT', 'DESC']],
    });
    res.json(docs);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getUploadedDocuments,
  getUploadedDocumentById,
  deleteUploadedDocument,
  getAllUploadedByFolder,
};
