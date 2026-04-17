const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const LifeAssuredDetail = sequelize.define('LifeAssuredDetail', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  LA_NAME: { type: DataTypes.STRING(255), allowNull: true },
  LA_DOB: { type: DataTypes.DATE, allowNull: true },
  LA_GENDER: { type: DataTypes.STRING(10), allowNull: true },
  LA_AGE: { type: DataTypes.INTEGER, allowNull: true },
  LA_EMAIL: { type: DataTypes.STRING(255), allowNull: true },
  LA_MOBILE: { type: DataTypes.STRING(20), allowNull: true },
  LA_EDUCATION: { type: DataTypes.STRING(100), allowNull: true },
  LA_OCCUPATION: { type: DataTypes.STRING(100), allowNull: true },
  LA_OCC_CATEGORY: { type: DataTypes.STRING(100), allowNull: true },
  LA_ANNUAL_INCOME: { type: DataTypes.DECIMAL(15,2), allowNull: true },
  LA_PAN: { type: DataTypes.STRING(20), allowNull: true },
  LA_AADHAR: { type: DataTypes.STRING(20), allowNull: true },
}, {
  tableName: 'life_assured_details',
  timestamps: false,
});

module.exports = LifeAssuredDetail;
