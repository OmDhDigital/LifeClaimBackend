const userService = require('../services/userService');

async function getUserByUsername(req, res, next) {
  try {
    const user = await userService.getUserByUsername(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const data = user.dataValues ? { ...user.dataValues } : { ...user };
    delete data.password;
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function getUsers(req, res, next) {
  try {
    const users = await userService.getUsers();
    res.json(users);
  } catch (err) {
    next(err);
  }
}

async function createUser(req, res, next) {
  try {
    const { id, firstName, lastName, email, phoneNumber, createdBy, password, roles } = req.body;
    const created = await userService.createUser({
      username: id,
      first_Name: firstName,
      last_Name: lastName,
      email,
      phoneNumber,
      created_By: createdBy,
      password,
      roles,
    });
    res.status(201).json({ userid: created.id });
  } catch (err) {
    next(err);
  }
}

async function updateUser(req, res, next) {
  try {
    await userService.updateUser(req.params.id, req.body);
    res.json({ msg: 'updated' });
  } catch (err) {
    next(err);
  }
}

async function deleteUser(req, res, next) {
  try {
    await userService.deleteUser(req.params.id);
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}

module.exports = { getUserByUsername, getUsers, createUser, updateUser, deleteUser };
