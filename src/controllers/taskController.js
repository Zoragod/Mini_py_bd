const prisma = require('../config/db');

/** GET /api/tasks — Listar todas las tareas con su usuario */
const getAllTasks = async (req, res, next) => {
  try {
    const { userId } = req.query;
    const where = userId ? { userId: parseInt(userId) } : {};
    const tasks = await prisma.task.findMany({
      where,
      include: { user: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ status: 'ok', data: tasks });
  } catch (error) {
    next(error);
  }
};

/** GET /api/tasks/:id — Obtener una tarea por ID */
const getTaskById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await prisma.task.findUnique({
      where: { id: parseInt(id) },
      include: { user: true },
    });
    if (!task) {
      return res.status(404).json({ status: 'error', message: 'Tarea no encontrada.' });
    }
    res.json({ status: 'ok', data: task });
  } catch (error) {
    next(error);
  }
};

/** POST /api/tasks — Crear una tarea */
const createTask = async (req, res, next) => {
  try {
    const { title, description, userId } = req.body;
    if (!title || !userId) {
      return res.status(400).json({ status: 'error', message: 'Título y userId son obligatorios.' });
    }
    // Verificar que el usuario existe
    const userExists = await prisma.user.findUnique({ where: { id: parseInt(userId) } });
    if (!userExists) {
      return res.status(404).json({ status: 'error', message: 'El usuario asignado no existe.' });
    }
    const task = await prisma.task.create({
      data: { title, description: description || null, userId: parseInt(userId) },
      include: { user: true },
    });
    res.status(201).json({ status: 'ok', data: task });
  } catch (error) {
    next(error);
  }
};

/** PUT /api/tasks/:id — Actualizar una tarea */
const updateTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, completed, userId } = req.body;
    const data = {};
    if (title !== undefined) data.title = title;
    if (description !== undefined) data.description = description;
    if (completed !== undefined) data.completed = completed;
    if (userId !== undefined) data.userId = parseInt(userId);

    const task = await prisma.task.update({
      where: { id: parseInt(id) },
      data,
      include: { user: true },
    });
    res.json({ status: 'ok', data: task });
  } catch (error) {
    next(error);
  }
};

/** PATCH /api/tasks/:id/toggle — Alternar estado completado */
const toggleTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    const task = await prisma.task.findUnique({ where: { id: parseInt(id) } });
    if (!task) {
      return res.status(404).json({ status: 'error', message: 'Tarea no encontrada.' });
    }
    const updated = await prisma.task.update({
      where: { id: parseInt(id) },
      data: { completed: !task.completed },
      include: { user: true },
    });
    res.json({ status: 'ok', data: updated });
  } catch (error) {
    next(error);
  }
};

/** DELETE /api/tasks/:id — Eliminar una tarea */
const deleteTask = async (req, res, next) => {
  try {
    const { id } = req.params;
    await prisma.task.delete({
      where: { id: parseInt(id) },
    });
    res.json({ status: 'ok', message: 'Tarea eliminada correctamente.' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, toggleTask, deleteTask };
