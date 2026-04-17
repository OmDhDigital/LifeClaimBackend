const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const EagleScreen = sequelize.define('EagleScreen', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  EAGLE_SCORE: { type: DataTypes.DOUBLE, allowNull: true },
  EAGLE_REMARKS: { type: DataTypes.TEXT, allowNull: true },
  EAGLE_DECISION: { type: DataTypes.STRING(100), allowNull: true },
  EAGLE_DATE: { type: DataTypes.DATE, allowNull: true },
}, {
  tableName: 'eagle_screen',
  timestamps: false,
});

module.exports = EagleScreen;
