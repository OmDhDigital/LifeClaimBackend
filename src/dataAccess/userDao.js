const User = require('../models/User');

async function getUserByUsername(username) {
  return User.findOne({ where: { username } });
}

async function getUserById(id) {
  return User.findByPk(id);
}

async function getAllUsers() {
  return User.findAll();
}

async function createUser(data) {
  return User.create(data);
}

async function updateUser(id, data) {
  return User.update(data, { where: { id } });
}

async function deleteUser(id) {
  return User.destroy({ where: { id } });
}

module.exports = { getUserByUsername, getUserById, getAllUsers, createUser, updateUser, deleteUser };
