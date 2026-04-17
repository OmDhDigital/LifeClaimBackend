const userDao = require('../dataAccess/userDao');

async function getUserByUsername(username) {
  return userDao.getUserByUsername(username);
}

async function getUsers() {
  return userDao.getAllUsers();
}

async function createUser(data) {
  return userDao.createUser(data);
}

async function updateUser(id, data) {
  return userDao.updateUser(id, data);
}

async function deleteUser(id) {
  return userDao.deleteUser(id);
}

module.exports = { getUserByUsername, getUsers, createUser, updateUser, deleteUser };
