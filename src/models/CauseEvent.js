const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const CauseEvent = sequelize.define('CauseEvent', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  CAUSE_CODE: { type: DataTypes.STRING(50), allowNull: true },
  CAUSE_DESCRIPTION: { type: DataTypes.STRING(255), allowNull: true },
  EVENT_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  EVENT_DATE: { type: DataTypes.DATE, allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'cause_event',
  timestamps: false,
});

module.exports = CauseEvent;
