const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const UploadedDocuments = sequelize.define('UploadedDocuments', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  FILE_NAME: { type: DataTypes.STRING(255), allowNull: true },
  DOCUMENT_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  FOLDER_ID: { type: DataTypes.STRING(100), allowNull: true },
  NODE_ID: { type: DataTypes.STRING(100), allowNull: true },
  UPLOADED_BY: { type: DataTypes.STRING(100), allowNull: true },
  UPLOADED_AT: { type: DataTypes.DATE, allowNull: true, defaultValue: DataTypes.NOW },
}, {
  tableName: 'uploadeddocuments',
  timestamps: false,
});

module.exports = UploadedDocuments;
