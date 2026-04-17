const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Requirement = sequelize.define('Requirement', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  REQUIREMENT_STATUS: { type: DataTypes.STRING(50), allowNull: true },
  REQUIREMENT_DATE: { type: DataTypes.DATE, allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'requirements',
  timestamps: false,
});

module.exports = Requirement;
