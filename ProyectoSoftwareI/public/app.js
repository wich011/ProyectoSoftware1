const API_URL = 'http://localhost:3000/api/tasks';

// Cargar tareas al iniciar
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    loadStats();
});

// Manejar envío del formulario
document.getElementById('taskForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    await createTask();
});

// Crear tarea
async function createTask() {
    const title = document.getElementById('taskTitle').value;
    const description = document.getElementById('taskDescription').value;
    const priority = document.getElementById('taskPriority').value;
    const status = document.getElementById('taskStatus').value;
    const dueDate = document.getElementById('taskDueDate').value;

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title, description, priority, status, dueDate })
        });

        const result = await response.json();
        
        if (result.success) {
            alert('✅ Tarea creada exitosamente');
            document.getElementById('taskForm').reset();
            loadTasks();
            loadStats();
        } else {
            alert('❌ Error: ' + result.message);
        }
    } catch (error) {
        alert('❌ Error de conexión: ' + error.message);
    }
}

// Cargar todas las tareas
async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        const result = await response.json();

        const taskList = document.getElementById('taskList');
        
        if (result.data.length === 0) {
            taskList.innerHTML = '<div class="empty-state">📝 No hay tareas. ¡Crea una nueva!</div>';
            return;
        }

        taskList.innerHTML = result.data.map(task => `
            <div class="task ${task.priority}-priority">
                <div class="task-header">
                    <div class="task-title">${task.title}</div>
                    <div class="task-badges">
                        <span class="badge ${task.status}">${getStatusText(task.status)}</span>
                        <span class="badge ${task.priority}">${getPriorityText(task.priority)}</span>
                    </div>
                </div>
                ${task.description ? `<div class="task-description">${task.description}</div>` : ''}
                ${task.dueDate ? `<div class="task-meta">📅 Vence: ${new Date(task.dueDate).toLocaleDateString()}</div>` : ''}
                <div class="task-actions">
                    <button class="btn btn-edit" onclick="updateTaskStatus('${task._id}', 'completed')">
                        ✅ Completar
                    </button>
                    <button class="btn btn-delete" onclick="deleteTask('${task._id}')">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error:', error);
    }
}

// Cargar estadísticas
async function loadStats() {
    try {
        const response = await fetch(`${API_URL}/stats`);
        const result = await response.json();

        if (result.success) {
            document.getElementById('totalTasks').textContent = result.data.total;
            document.getElementById('pendingTasks').textContent = result.data.pending;
            document.getElementById('inProgressTasks').textContent = result.data.inProgress;
            document.getElementById('completedTasks').textContent = result.data.completed;
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

// Actualizar estado de tarea
async function updateTaskStatus(id, status) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status })
        });

        const result = await response.json();
        
        if (result.success) {
            loadTasks();
            loadStats();
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Eliminar tarea
async function deleteTask(id) {
    if (!confirm('¿Estás seguro de eliminar esta tarea?')) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const result = await response.json();
        
        if (result.success) {
            alert('✅ Tarea eliminada');
            loadTasks();
            loadStats();
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// Funciones auxiliares
function getStatusText(status) {
    const texts = {
        'pending': 'Pendiente',
        'in-progress': 'En Progreso',
        'completed': 'Completada'
    };
    return texts[status] || status;
}

function getPriorityText(priority) {
    const texts = {
        'low': 'Baja',
        'medium': 'Media',
        'high': 'Alta'
    };
    return texts[priority] || priority;
}