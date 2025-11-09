const mongoose = require('mongoose');
const Task = require('../src/models/Task');

describe('Task Model Test', () => {
  // Conectar a base de datos de prueba antes de los tests
  beforeAll(async () => {
    await mongoose.connect('mongodb://localhost:27017/taskdb-test');
  });

  // Limpiar después de cada test
  afterEach(async () => {
    await Task.deleteMany({});
  });

  // Desconectar después de todos los tests
  afterAll(async () => {
    await mongoose.connection.close();
  });

  // TEST 1: Crear una tarea válida
  test('Debe crear una tarea válida', async () => {
    const taskData = {
      title: 'Test Task',
      description: 'Test Description',
      status: 'pending',
      priority: 'high'
    };

    const task = new Task(taskData);
    const savedTask = await task.save();

    expect(savedTask._id).toBeDefined();
    expect(savedTask.title).toBe(taskData.title);
    expect(savedTask.description).toBe(taskData.description);
    expect(savedTask.status).toBe('pending');
    expect(savedTask.priority).toBe('high');
  });

  // TEST 2: Validar campo obligatorio
  test('Debe fallar si no tiene título', async () => {
    const taskData = {
      description: 'Test without title'
    };

    const task = new Task(taskData);

    let error;
    try {
      await task.save();
    } catch (err) {
      error = err;
    }

    expect(error).toBeDefined();
    expect(error.errors.title).toBeDefined();
  });

  // TEST 3: Valores por defecto
  test('Debe tener valores por defecto correctos', async () => {
    const taskData = {
      title: 'Task with defaults'
    };

    const task = new Task(taskData);
    const savedTask = await task.save();

    expect(savedTask.status).toBe('pending');
    expect(savedTask.priority).toBe('medium');
    expect(savedTask.createdAt).toBeDefined();
    expect(savedTask.updatedAt).toBeDefined();
  });

  // TEST 4: Validar enum de status
  test('Debe rechazar valores inválidos de status', async () => {
    const taskData = {
      title: 'Test Task',
      status: 'invalid-status'
    };

    const task = new Task(taskData);

    let error;
    try {
      await task.save();
    } catch (err) {
      error = err;
    }

    expect(error).toBeDefined();
  });

  // TEST 5: Actualizar updatedAt automáticamente
  test('Debe actualizar updatedAt al guardar', async () => {
    const task = new Task({
      title: 'Test Task'
    });

    const savedTask = await task.save();
    const originalUpdatedAt = savedTask.updatedAt;

    // Esperar 100ms
    await new Promise(resolve => setTimeout(resolve, 100));

    savedTask.title = 'Updated Title';
    await savedTask.save();

    expect(savedTask.updatedAt.getTime()).toBeGreaterThan(originalUpdatedAt.getTime());
  });
});