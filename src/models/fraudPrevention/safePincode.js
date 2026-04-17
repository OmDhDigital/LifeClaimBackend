const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const SafePincode = sequelize.define('SafePincode', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  PINCODE: { type: DataTypes.STRING(10), allowNull: false },
  CITY: { type: DataTypes.STRING(100), allowNull: true },
  STATE: { type: DataTypes.STRING(100), allowNull: true },
  FRAUD_FLAG: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'safe_pincode',
  timestamps: false,
});

module.exports = SafePincode;
