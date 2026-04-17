const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const InsuranceProofDetails = sequelize.define('InsuranceProofDetails', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  INSURER_NAME: { type: DataTypes.STRING(255), allowNull: true },
  POLICY_NUMBER: { type: DataTypes.STRING(100), allowNull: true },
  SUM_ASSURED: { type: DataTypes.DECIMAL(15,2), allowNull: true },
  POLICY_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'caps_other_insurance',
  timestamps: false,
});

module.exports = InsuranceProofDetails;
