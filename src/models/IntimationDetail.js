const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const IntimationDetail = sequelize.define('IntimationDetail', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  INTIMATION_DATE: { type: DataTypes.DATE, allowNull: true },
  INTIMATION_MODE: { type: DataTypes.STRING(100), allowNull: true },
  INTIMATED_BY: { type: DataTypes.STRING(255), allowNull: true },
  INTIMATION_SOURCE: { type: DataTypes.STRING(100), allowNull: true },
  DATE_OF_DEATH: { type: DataTypes.DATE, allowNull: true },
  CAUSE_OF_DEATH: { type: DataTypes.STRING(255), allowNull: true },
  PLACE_OF_DEATH: { type: DataTypes.STRING(255), allowNull: true },
  HOSPITAL_NAME: { type: DataTypes.STRING(255), allowNull: true },
  CITY: { type: DataTypes.STRING(100), allowNull: true },
  STATE: { type: DataTypes.STRING(100), allowNull: true },
  COUNTRY: { type: DataTypes.STRING(100), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'intimation_details',
  timestamps: false,
});

module.exports = IntimationDetail;
