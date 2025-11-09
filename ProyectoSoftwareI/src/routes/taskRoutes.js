const express = require('express');
const router = express.Router();
const taskController = require('../controllers/taskController');

// Rutas CRUD
router.post('/', taskController.createTask);           // CREATE
router.get('/', taskController.getAllTasks);           // READ ALL
router.get('/stats', taskController.getStats);         // STATS
router.get('/:id', taskController.getTaskById);        // READ ONE
router.put('/:id', taskController.updateTask);         // UPDATE
router.delete('/:id', taskController.deleteTask);      // DELETE

module.exports = router;