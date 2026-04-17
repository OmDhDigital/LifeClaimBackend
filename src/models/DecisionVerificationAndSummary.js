const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const DecisionVerificationAndSummary = sequelize.define('DecisionVerificationAndSummary', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  VERIFIER_DECISION: { type: DataTypes.STRING(100), allowNull: true },
  VERIFIER_REMARKS: { type: DataTypes.TEXT, allowNull: true },
  VERIFICATION_DATE: { type: DataTypes.DATE, allowNull: true },
  VERIFIED_BY: { type: DataTypes.STRING(100), allowNull: true },
  SUMMARY_REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'decision_verification_and_summary',
  timestamps: false,
});

module.exports = DecisionVerificationAndSummary;
