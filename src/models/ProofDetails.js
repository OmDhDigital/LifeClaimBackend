const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ProofDetails = sequelize.define('ProofDetails', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  PROOF_TYPE: { type: DataTypes.STRING(100), allowNull: true },
  PROOF_NUMBER: { type: DataTypes.STRING(100), allowNull: true },
  PROOF_DATE: { type: DataTypes.DATE, allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'proof_details',
  timestamps: false,
});

module.exports = ProofDetails;
