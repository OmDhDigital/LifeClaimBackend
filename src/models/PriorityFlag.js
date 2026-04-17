const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const PriorityFlag = sequelize.define('PriorityFlag', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  FLAG_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  FLAG_VALUE: { type: DataTypes.STRING(50), allowNull: true },
  FLAG_DATE: { type: DataTypes.DATE, allowNull: true },
  FLAGGED_BY: { type: DataTypes.STRING(100), allowNull: true },
}, {
  tableName: 'caps_priority_flags_mapping',
  timestamps: false,
});

module.exports = PriorityFlag;
