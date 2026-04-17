const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const DecisionAccessor = sequelize.define('DecisionAccessor', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  DECISION: { type: DataTypes.STRING(100), allowNull: true },
  DECISION_REASON: { type: DataTypes.STRING(255), allowNull: true },
  DECISION_DATE: { type: DataTypes.DATE, allowNull: true },
  DECISION_BY: { type: DataTypes.STRING(100), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
  REPUDIATION_REASON: { type: DataTypes.STRING(255), allowNull: true },
}, {
  tableName: 'decision_accessor',
  timestamps: false,
});

module.exports = DecisionAccessor;
