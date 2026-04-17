const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ReqCommonDetails = sequelize.define('ReqCommonDetails', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  REQUIREMENT_NAME: { type: DataTypes.STRING(255), allowNull: true },
  STATUS: { type: DataTypes.STRING(50), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'req_common_details',
  timestamps: false,
});

module.exports = ReqCommonDetails;
