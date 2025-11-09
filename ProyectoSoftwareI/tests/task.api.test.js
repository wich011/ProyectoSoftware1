const request = require('supertest');
const mongoose = require('mongoose');
const Task = require('../src/models/Task');

// Importar app DESPUÉS de configurar el entorno
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb://localhost:27017/taskdb-test';

const app = require('../src/index');

describe('Task API Integration Tests', () => {
  beforeAll(async () => {
    // Si ya está conectado, usar esa conexión
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect('mongodb://localhost:27017/taskdb-test');
    }
  });

  afterEach(async () => {
    await Task.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
  });

  // TEST 1: GET /api/tasks - Obtener todas las tareas
  describe('GET /api/tasks', () => {
    test('Debe retornar array vacío si no hay tareas', async () => {
      const response = await request(app).get('/api/tasks');

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toEqual([]);
      expect(response.body.count).toBe(0);
    });

    test('Debe retornar todas las tareas', async () => {
      await Task.create([
        { title: 'Task 1', description: 'Description 1' },
        { title: 'Task 2', description: 'Description 2' }
      ]);

      const response = await request(app).get('/api/tasks');

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.count).toBe(2);
      expect(response.body.data).toHaveLength(2);
    });
  });

  // TEST 2: POST /api/tasks - Crear tarea
  describe('POST /api/tasks', () => {
    test('Debe crear una nueva tarea', async () => {
      const taskData = {
        title: 'New Task',
        description: 'Task Description',
        priority: 'high',
        status: 'pending'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData);

      expect(response.statusCode).toBe(201);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe(taskData.title);
      expect(response.body.data._id).toBeDefined();
    });

    test('Debe fallar sin título', async () => {
      const taskData = {
        description: 'Task without title'
      };

      const response = await request(app)
        .post('/api/tasks')
        .send(taskData);

      expect(response.statusCode).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  // TEST 3: GET /api/tasks/:id - Obtener tarea por ID
  describe('GET /api/tasks/:id', () => {
    test('Debe retornar una tarea por ID', async () => {
      const task = await Task.create({
        title: 'Test Task',
        description: 'Test Description'
      });

      const response = await request(app).get(`/api/tasks/${task._id}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Test Task');
    });

    test('Debe retornar 404 si la tarea no existe', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app).get(`/api/tasks/${fakeId}`);

      expect(response.statusCode).toBe(404);
      expect(response.body.success).toBe(false);
    });
  });

  // TEST 4: PUT /api/tasks/:id - Actualizar tarea
  describe('PUT /api/tasks/:id', () => {
    test('Debe actualizar una tarea', async () => {
      const task = await Task.create({
        title: 'Original Title',
        description: 'Original Description'
      });

      const updatedData = {
        title: 'Updated Title',
        status: 'completed'
      };

      const response = await request(app)
        .put(`/api/tasks/${task._id}`)
        .send(updatedData);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.title).toBe('Updated Title');
      expect(response.body.data.status).toBe('completed');
    });
  });

  // TEST 5: DELETE /api/tasks/:id - Eliminar tarea
  describe('DELETE /api/tasks/:id', () => {
    test('Debe eliminar una tarea', async () => {
      const task = await Task.create({
        title: 'Task to Delete',
        description: 'Will be deleted'
      });

      const response = await request(app).delete(`/api/tasks/${task._id}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);

      const deletedTask = await Task.findById(task._id);
      expect(deletedTask).toBeNull();
    });
  });

  // TEST 6: GET /api/tasks/stats - Estadísticas
  describe('GET /api/tasks/stats', () => {
    test('Debe retornar estadísticas correctas', async () => {
      await Task.create([
        { title: 'Task 1', status: 'pending' },
        { title: 'Task 2', status: 'pending' },
        { title: 'Task 3', status: 'in-progress' },
        { title: 'Task 4', status: 'completed' }
      ]);

      const response = await request(app).get('/api/tasks/stats');

      expect(response.statusCode).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.total).toBe(4);
      expect(response.body.data.pending).toBe(2);
      expect(response.body.data.inProgress).toBe(1);
      expect(response.body.data.completed).toBe(1);
    });
  });
});