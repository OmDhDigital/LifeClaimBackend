const Role = require('../models/Role');

async function getRoles(req, res, next) {
  try {
    const roles = await Role.findAll({ order: [['ROLE_NAME', 'ASC']] });
    res.json(roles);
  } catch (err) {
    next(err);
  }
}

async function getRoleById(req, res, next) {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) return res.status(404).json({ message: 'Role not found' });
    res.json(role);
  } catch (err) {
    next(err);
  }
}

async function createRole(req, res, next) {
  try {
    const { roleName, description } = req.body;
    if (!roleName) return res.status(400).json({ message: 'roleName is required' });

    const existing = await Role.findOne({ where: { ROLE_NAME: roleName } });
    if (existing) return res.status(409).json({ message: 'Role already exists' });

    const role = await Role.create({ ROLE_NAME: roleName, DESCRIPTION: description || null });
    res.status(201).json(role);
  } catch (err) {
    next(err);
  }
}

async function updateRole(req, res, next) {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) return res.status(404).json({ message: 'Role not found' });
    await role.update(req.body);
    res.json(role);
  } catch (err) {
    next(err);
  }
}

async function deleteRole(req, res, next) {
  try {
    const role = await Role.findByPk(req.params.id);
    if (!role) return res.status(404).json({ message: 'Role not found' });
    await role.destroy();
    res.sendStatus(204);
  } catch (err) {
    next(err);
  }
}

module.exports = { getRoles, getRoleById, createRole, updateRole, deleteRole };
