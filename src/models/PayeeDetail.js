const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const PayeeDetail = sequelize.define('PayeeDetail', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  PAYEE_NAME: { type: DataTypes.STRING(255), allowNull: true },
  PAYEE_RELATION: { type: DataTypes.STRING(100), allowNull: true },
  PAYEE_BANK: { type: DataTypes.STRING(255), allowNull: true },
  PAYEE_ACCOUNT: { type: DataTypes.STRING(50), allowNull: true },
  PAYEE_IFSC: { type: DataTypes.STRING(20), allowNull: true },
  PAYEE_PAN: { type: DataTypes.STRING(20), allowNull: true },
  PAYEE_AADHAR: { type: DataTypes.STRING(20), allowNull: true },
  PAYEE_MOBILE: { type: DataTypes.STRING(20), allowNull: true },
  PAYEE_EMAIL: { type: DataTypes.STRING(255), allowNull: true },
  PAYEE_PERCENT: { type: DataTypes.DECIMAL(5,2), allowNull: true },
}, {
  tableName: 'payee_details',
  timestamps: false,
});

module.exports = PayeeDetail;
