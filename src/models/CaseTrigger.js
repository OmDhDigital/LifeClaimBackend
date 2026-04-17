const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const CaseTrigger = sequelize.define('CaseTrigger', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  TRIGGER_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  TRIGGER_DATE: { type: DataTypes.DATE, allowNull: true },
  TRIGGER_BY: { type: DataTypes.STRING(100), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'case_trigger',
  timestamps: false,
});

module.exports = CaseTrigger;
