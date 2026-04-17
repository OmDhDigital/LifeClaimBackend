const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const AgentRepudiationHistory = sequelize.define('AgentRepudiationHistory', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  AGENT_CODE: { type: DataTypes.STRING(50), allowNull: true },
  AGENT_NAME: { type: DataTypes.STRING(255), allowNull: true },
  REPUDIATION_DATE: { type: DataTypes.DATE, allowNull: true },
  REPUDIATION_REASON: { type: DataTypes.STRING(255), allowNull: true },
  REPUDIATION_COUNT: { type: DataTypes.INTEGER, allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'agent_repudiation_history',
  timestamps: false,
});

module.exports = AgentRepudiationHistory;
