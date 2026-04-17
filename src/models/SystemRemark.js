const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const SystemRemark = sequelize.define('SystemRemark', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  REMARK: { type: DataTypes.TEXT, allowNull: true },
  REMARK_DATE: { type: DataTypes.DATE, allowNull: true },
  REMARK_TYPE: { type: DataTypes.STRING(50), allowNull: true },
}, {
  tableName: 'system_remark',
  timestamps: false,
});

module.exports = SystemRemark;
