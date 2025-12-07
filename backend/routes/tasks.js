const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const { body, validationResult } = require('express-validator');
const authMiddleware = require('../middleware/auth'); 


// @route   GET /api/tasks
// @desc    Obtener todas las tareas del usuario
// @access  Private
router.get('/', authMiddleware, async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user.id })
      .sort({ dueDate: 1 })
      .populate('user', 'name email');
    
    res.json(tasks);
  } catch (error) {
    console.error('Error al obtener tareas:', error);
    res.status(500).json({ msg: 'Error del servidor' });
  }
});

// @route   GET /api/tasks/:id
// @desc    Obtener una tarea específica
// @access  Private
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id
    }).populate('user', 'name email');

    if (!task) {
      return res.status(404).json({ msg: 'Tarea no encontrada' });
    }

    res.json(task);
  } catch (error) {
    console.error('Error al obtener tarea:', error);
    res.status(500).json({ msg: 'Error del servidor' });
  }
});

// @route   POST /api/tasks
// @desc    Crear nueva tarea
// @access  Private
router.post('/', [
  authMiddleware,
  body('title').notEmpty().trim(),
  body('dueDate').isISO8601(),
  body('priority').isIn(['baja', 'media', 'alta']),
  body('status').isIn(['pendiente', 'en_progreso', 'completada'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { title, description, dueDate, status, priority, category, subject, tags } = req.body;

    const task = new Task({
      user: req.user.id,
      title,
      description,
      dueDate,
      status: status || 'pendiente',
      priority: priority || 'media',
      category: category || 'académica',
      subject,
      tags: tags || []
    });

    await task.save();

    res.status(201).json(task);
  } catch (error) {
    console.error('Error al crear tarea:', error);
    res.status(500).json({ msg: 'Error del servidor' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Actualizar tarea
// @access  Private
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const { title, description, dueDate, status, priority, category, subject, tags } = req.body;

    let task = await Task.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!task) {
      return res.status(404).json({ msg: 'Tarea no encontrada' });
    }

    // Actualizar solo los campos proporcionados
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (status !== undefined) task.status = status;
    if (priority !== undefined) task.priority = priority;
    if (category !== undefined) task.category = category;
    if (subject !== undefined) task.subject = subject;
    if (tags !== undefined) task.tags = tags;

    await task.save();

    res.json(task);
  } catch (error) {
    console.error('Error al actualizar tarea:', error);
    res.status(500).json({ msg: 'Error del servidor' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Eliminar tarea
// @access  Private
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!task) {
      return res.status(404).json({ msg: 'Tarea no encontrada' });
    }

    res.json({ msg: 'Tarea eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar tarea:', error);
    res.status(500).json({ msg: 'Error del servidor' });
  }
});

module.exports = router;