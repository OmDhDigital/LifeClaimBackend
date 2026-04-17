const { DataTypes } = require('sequelize');
const sequelize = require('../config/sequelize');
const bcrypt = require('bcrypt');

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING, unique: true, allowNull: false },
    first_Name: { type: DataTypes.STRING, allowNull: false },
    last_Name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false },
    phoneNumber: { type: DataTypes.STRING, allowNull: false },
    active: { type: DataTypes.BOOLEAN, defaultValue: true },
    created_On: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    created_By: { type: DataTypes.STRING, allowNull: false },
    password: { type: DataTypes.STRING, allowNull: false },
    roles: { type: DataTypes.JSON, allowNull: true },
    failed_attempts: { type: DataTypes.INTEGER, defaultValue: 0 },
    lockout_until: { type: DataTypes.DATE, allowNull: true },
    current_session_id: { type: DataTypes.STRING, allowNull: true },
  },
  {
    tableName: 'users',
    timestamps: false,
  }
);

User.beforeSave(async (user) => {
  if (user.isNewRecord || user.changed('password')) {
    user.password = await bcrypt.hash(user.password, 10);
  }
});

module.exports = User;
