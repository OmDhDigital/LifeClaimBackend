const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const TrapScore = sequelize.define('TrapScore', {
  TRAP_ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_ID: { type: DataTypes.STRING(255), allowNull: true },
  TRAP_SCORE_DATE: { type: DataTypes.DATEONLY, allowNull: true },
  ASSESSOR_NAME: { type: DataTypes.STRING(255), allowNull: true },
  ASSESSOR_ID: { type: DataTypes.STRING(255), allowNull: true },
  TRAP_REMARKS: { type: DataTypes.STRING(10000), allowNull: true },
  TRAP_SCORE: { type: DataTypes.DOUBLE, allowNull: true },
}, {
  tableName: 'trap_score',
  timestamps: false,
});

module.exports = TrapScore;
