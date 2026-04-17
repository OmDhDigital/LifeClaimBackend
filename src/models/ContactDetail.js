const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ContactDetail = sequelize.define('ContactDetail', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  ADDRESS_LINE1: { type: DataTypes.STRING(255), allowNull: true },
  ADDRESS_LINE2: { type: DataTypes.STRING(255), allowNull: true },
  CITY: { type: DataTypes.STRING(100), allowNull: true },
  STATE: { type: DataTypes.STRING(100), allowNull: true },
  PINCODE: { type: DataTypes.STRING(10), allowNull: true },
  COUNTRY: { type: DataTypes.STRING(100), allowNull: true },
  PHONE: { type: DataTypes.STRING(20), allowNull: true },
  MOBILE: { type: DataTypes.STRING(20), allowNull: true },
  EMAIL: { type: DataTypes.STRING(255), allowNull: true },
}, {
  tableName: 'contact_details',
  timestamps: false,
});

module.exports = ContactDetail;
