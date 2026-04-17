const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const DecisionSystem = sequelize.define('DecisionSystem', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  SYSTEM_DECISION: { type: DataTypes.STRING(100), allowNull: true },
  SYSTEM_REMARKS: { type: DataTypes.TEXT, allowNull: true },
  GENERATED_DATE: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'decision_system',
  timestamps: false,
});

module.exports = DecisionSystem;
