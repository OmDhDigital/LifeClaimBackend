const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ReqEmail = sequelize.define('ReqEmail', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  EMAIL_SUBJECT: { type: DataTypes.STRING(255), allowNull: true },
  EMAIL_BODY: { type: DataTypes.TEXT, allowNull: true },
  SENT_TO: { type: DataTypes.STRING(255), allowNull: true },
  SENT_DATE: { type: DataTypes.DATE, allowNull: true },
  STATUS: { type: DataTypes.STRING(50), allowNull: true },
}, {
  tableName: 'req_email',
  timestamps: false,
});

module.exports = ReqEmail;
