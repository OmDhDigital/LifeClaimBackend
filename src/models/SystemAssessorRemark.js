const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const SystemAssessorRemark = sequelize.define('SystemAssessorRemark', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  REMARK: { type: DataTypes.TEXT, allowNull: true },
  REMARK_DATE: { type: DataTypes.DATE, allowNull: true },
  REMARK_BY: { type: DataTypes.STRING(100), allowNull: true },
  REMARK_TYPE: { type: DataTypes.STRING(50), allowNull: true },
}, {
  tableName: 'system_assessor_remark',
  timestamps: false,
});

module.exports = SystemAssessorRemark;
