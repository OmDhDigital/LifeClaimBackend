const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const RequirementTable = sequelize.define('RequirementTable', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  REQUIREMENT_NAME: { type: DataTypes.STRING(255), allowNull: true },
  REQUIREMENT_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  STATUS: { type: DataTypes.STRING(50), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
  RECEIVED_DATE: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'requirement_table',
  timestamps: false,
});

module.exports = RequirementTable;
