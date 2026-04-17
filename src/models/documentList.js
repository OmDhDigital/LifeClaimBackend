const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const DocumentList = sequelize.define('DocumentList', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  DOCUMENT_NAME: { type: DataTypes.STRING(255), allowNull: false },
  DOCUMENT_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  CLAIM_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  MANDATORY: { type: DataTypes.BOOLEAN, defaultValue: false },
  DESCRIPTION: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'documentlist',
  timestamps: false,
});

module.exports = DocumentList;
