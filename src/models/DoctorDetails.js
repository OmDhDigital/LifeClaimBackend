const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const DoctorDetails = sequelize.define('DoctorDetails', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  DOCTOR_NAME: { type: DataTypes.STRING(255), allowNull: true },
  DOCTOR_SPECIALIZATION: { type: DataTypes.STRING(100), allowNull: true },
  REGISTRATION_NO: { type: DataTypes.STRING(50), allowNull: true },
  HOSPITAL_NAME: { type: DataTypes.STRING(255), allowNull: true },
  PHONE: { type: DataTypes.STRING(20), allowNull: true },
}, {
  tableName: 'doctor_details',
  timestamps: false,
});

module.exports = DoctorDetails;
