const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const HospitalDetails = sequelize.define('HospitalDetails', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  HOSPITAL_NAME: { type: DataTypes.STRING(255), allowNull: true },
  HOSPITAL_ADDRESS: { type: DataTypes.TEXT, allowNull: true },
  CITY: { type: DataTypes.STRING(100), allowNull: true },
  STATE: { type: DataTypes.STRING(100), allowNull: true },
  PINCODE: { type: DataTypes.STRING(10), allowNull: true },
  PHONE: { type: DataTypes.STRING(20), allowNull: true },
  EMAIL: { type: DataTypes.STRING(255), allowNull: true },
  REGISTRATION_NO: { type: DataTypes.STRING(50), allowNull: true },
}, {
  tableName: 'hospital_details',
  timestamps: false,
});

module.exports = HospitalDetails;
