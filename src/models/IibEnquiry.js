const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const IibEnquiry = sequelize.define('IibEnquiry', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  ENQUIRY_DATE: { type: DataTypes.DATE, allowNull: true },
  ENQUIRY_STATUS: { type: DataTypes.STRING(50), allowNull: true },
  IIB_RESPONSE: { type: DataTypes.TEXT, allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'iib_enquiry',
  timestamps: false,
});

module.exports = IibEnquiry;
