const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const EstablishedCause = sequelize.define('EstablishedCause', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  ESTABLISHED_CAUSE: { type: DataTypes.STRING(255), allowNull: true },
  ESTABLISHED_DATE: { type: DataTypes.DATE, allowNull: true },
  ESTABLISHED_BY: { type: DataTypes.STRING(100), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'established_cause',
  timestamps: false,
});

module.exports = EstablishedCause;
