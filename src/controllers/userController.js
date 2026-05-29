const prisma = require('../config/db');

/** GET /api/users — Listar todos los usuarios con sus tareas */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      include: { tasks: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ status: 'ok', data: users });
  } catch (error) {
    next(error);
  }
};

/** GET /api/users/:id — Obtener un usuario por ID */
const getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      include: { tasks: true },
    });
    if (!user) {
      return res.status(404).json({ status: 'error', message: 'Usuario no encontrado.' });
    }
    res.json({ status: 'ok', data: user });
  } catch (error) {
    next(error);
  }
};

/** POST /api/users — Crear un usuario */
const createUser = async (req, res, next) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ status: 'error', message: 'Nombre y email son obligatorios.' });
    }
    const user = await prisma.user.create({
      data: { name, email },
    });
    res.status(201).json({ status: 'ok', data: user });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/users/:id — Actualizar un usuario */
const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;
    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: { name, email },
    });
    res.json({ status: 'ok', data: user });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/users/:id — Eliminar un usuario (cascade a tasks) */
const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.user.delete({
      where: { id: parseInt(id) },
    });
    res.json({ status: 'ok', message: 'Usuario eliminado correctamente.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser };
