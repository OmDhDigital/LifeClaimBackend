const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const RiderDetailsTable = sequelize.define('RiderDetailsTable', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  RIDER_CODE: { type: DataTypes.STRING(50), allowNull: true },
  RIDER_NAME: { type: DataTypes.STRING(255), allowNull: true },
  RIDER_SUM_ASSURED: { type: DataTypes.DECIMAL(15,2), allowNull: true },
  RIDER_STATUS: { type: DataTypes.STRING(50), allowNull: true },
  RIDER_DECISION: { type: DataTypes.STRING(100), allowNull: true },
}, {
  tableName: 'rider_details_table',
  timestamps: false,
});

module.exports = RiderDetailsTable;
