const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ReqLetter = sequelize.define('ReqLetter', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  LETTER_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  LETTER_DATE: { type: DataTypes.DATE, allowNull: true },
  SENT_TO: { type: DataTypes.STRING(255), allowNull: true },
  STATUS: { type: DataTypes.STRING(50), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'req_letter',
  timestamps: false,
});

module.exports = ReqLetter;
