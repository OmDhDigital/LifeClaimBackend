const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ParallelPolicy = sequelize.define('ParallelPolicy', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  POLICY_NUMBER: { type: DataTypes.STRING(100), allowNull: true },
  INSURER_NAME: { type: DataTypes.STRING(255), allowNull: true },
  SUM_ASSURED: { type: DataTypes.DECIMAL(15,2), allowNull: true },
  POLICY_STATUS: { type: DataTypes.STRING(50), allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'parallel_policies',
  timestamps: false,
});

module.exports = ParallelPolicy;
