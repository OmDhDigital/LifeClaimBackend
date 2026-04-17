const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ClaimSequence = sequelize.define('ClaimSequence', {
  ID: { type: DataTypes.INTEGER, allowNull: false },
  SEQ_NO: { type: DataTypes.STRING, allowNull: false },
}, {
  tableName: 'claim_sequence',
  timestamps: false,
});

module.exports = ClaimSequence;
