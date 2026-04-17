const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Telecalling = sequelize.define('Telecalling', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  CALL_DATE: { type: DataTypes.DATE, allowNull: true },
  CALLED_BY: { type: DataTypes.STRING(100), allowNull: true },
  CALL_STATUS: { type: DataTypes.STRING(50), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'telecalling',
  timestamps: false,
});

module.exports = Telecalling;
