const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const IncomeDetails = sequelize.define('IncomeDetails', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  INCOME_SOURCE: { type: DataTypes.STRING(100), allowNull: true },
  ANNUAL_INCOME: { type: DataTypes.DECIMAL(15,2), allowNull: true },
  PROOF_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'income_details',
  timestamps: false,
});

module.exports = IncomeDetails;
