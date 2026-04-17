const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const WitnessDetails = sequelize.define('WitnessDetails', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  WITNESS_NAME: { type: DataTypes.STRING(255), allowNull: true },
  WITNESS_RELATION: { type: DataTypes.STRING(100), allowNull: true },
  WITNESS_MOBILE: { type: DataTypes.STRING(20), allowNull: true },
  WITNESS_ADDRESS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'witness_details',
  timestamps: false,
});

module.exports = WitnessDetails;
