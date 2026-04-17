const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ClaimantDetail = sequelize.define('ClaimantDetail', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  CLAIMANT_NAME: { type: DataTypes.STRING(255), allowNull: true },
  CLAIMANT_RELATION: { type: DataTypes.STRING(100), allowNull: true },
  CLAIMANT_DOB: { type: DataTypes.DATE, allowNull: true },
  CLAIMANT_GENDER: { type: DataTypes.STRING(10), allowNull: true },
  CLAIMANT_MOBILE: { type: DataTypes.STRING(20), allowNull: true },
  CLAIMANT_EMAIL: { type: DataTypes.STRING(255), allowNull: true },
  CLAIMANT_PAN: { type: DataTypes.STRING(20), allowNull: true },
  CLAIMANT_AADHAR: { type: DataTypes.STRING(20), allowNull: true },
}, {
  tableName: 'claimant_details',
  timestamps: false,
});

module.exports = ClaimantDetail;
