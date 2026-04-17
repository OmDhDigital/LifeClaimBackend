const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const SmsScript = sequelize.define('SmsScript', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  SMS_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  SMS_TEXT: { type: DataTypes.TEXT, allowNull: true },
  SMS_DATE: { type: DataTypes.DATE, allowNull: true },
  SENT_TO: { type: DataTypes.STRING(20), allowNull: true },
  STATUS: { type: DataTypes.STRING(50), allowNull: true },
}, {
  tableName: 'sms_script',
  timestamps: false,
});

module.exports = SmsScript;
