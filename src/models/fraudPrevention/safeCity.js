const { DataTypes } = require('sequelize');
const sequelize = require('../../config/sequelize');

const SafeCity = sequelize.define('SafeCity', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CITY_NAME: { type: DataTypes.STRING(100), allowNull: false },
  STATE: { type: DataTypes.STRING(100), allowNull: true },
  FRAUD_FLAG: { type: DataTypes.BOOLEAN, defaultValue: false },
}, {
  tableName: 'safe_city',
  timestamps: false,
});

module.exports = SafeCity;
