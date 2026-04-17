const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');

const Role = sequelize.define('Role', {
  ID: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  ROLE_NAME: { type: DataTypes.STRING(100), allowNull: false },
  DESCRIPTION: { type: DataTypes.STRING(255), allowNull: true },
  CREATED_AT: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
}, {
  tableName: 'roles',
  timestamps: false,
});

module.exports = Role;
