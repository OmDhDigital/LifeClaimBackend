const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const ClaimsQuestions = sequelize.define('ClaimsQuestions', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  CLAIM_NUMBER: { type: DataTypes.STRING(50), allowNull: true },
  QUESTION_CODE: { type: DataTypes.STRING(50), allowNull: true },
  QUESTION_TEXT: { type: DataTypes.TEXT, allowNull: true },
  ANSWER: { type: DataTypes.TEXT, allowNull: true },
  REMARKS: { type: DataTypes.TEXT, allowNull: true },
}, {
  tableName: 'claim_questions',
  timestamps: false,
});

module.exports = ClaimsQuestions;
