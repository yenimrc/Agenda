import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaCheck, FaClock, FaExclamationTriangle } from 'react-icons/fa';
import { taskService } from '../services/tasks';
import TaskForm from './TaskForm';

const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

    useEffect(() => {
    console.log('🔧 [TaskList] Componente montado');
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      console.log('🔄 [TaskList] Iniciando carga de tareas...');
      
      const data = await taskService.getAll();
      
      console.log('✅ [TaskList] Tareas recibidas:', {
        count: data.length,
        sample: data.length > 0 ? data[0] : 'No hay tareas'
      });
      
      setTasks(data);
      setError(null);
    } catch (err) {
      console.error('❌ [TaskList] Error crítico:', {
        message: err.message,
        fullError: err,
        status: err.response?.status,
        data: err.response?.data
      });
      
      let errorMessage = 'Error al cargar las tareas';
      if (err.response?.status === 401) {
        errorMessage = 'Tu sesión expiró. Por favor, inicia sesión nuevamente.';
      } else if (err.response?.status === 404) {
        errorMessage = 'No se pudo conectar con el servidor. Verifica que el backend esté corriendo.';
      } else if (err.message) {
        errorMessage = `Error: ${err.message}`;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };


  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar esta tarea?')) {
      try {
        await taskService.delete(id);
        setTasks(tasks.filter(task => task._id !== id));
      } catch (err) {
        setError('Error al eliminar la tarea');
      }
    }
  };

  const handleEdit = (task) => {
    setEditingTask(task);
    setShowForm(true);
  };

  const handleFormSubmit = () => {
    setShowForm(false);
    setEditingTask(null);
    loadTasks();
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'alta': return 'priority-high';
      case 'media': return 'priority-medium';
      case 'baja': return 'priority-low';
      default: return '';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completada': return <FaCheck className="status-completed" />;
      case 'en_progreso': return <FaClock className="status-in-progress" />;
      default: return <FaExclamationTriangle className="status-pending" />;
    }
  };

  if (loading) return <div className="loading">Cargando tareas...</div>;
  if (error) return <div className="error">{error}</div>;

  return (
    <div className="task-list-container">
      <div className="task-header">
        <h2>Mis Tareas</h2>
        <button 
          onClick={() => setShowForm(true)}
          className="btn-primary"
        >
          + Nueva Tarea
        </button>
      </div>

      {showForm && (
        <TaskForm 
          task={editingTask}
          onSubmit={handleFormSubmit}
          onCancel={() => {
            setShowForm(false);
            setEditingTask(null);
          }}
        />
      )}

      {tasks.length === 0 ? (
        <div className="empty-state">
          <p>No tienes tareas pendientes</p>
          <button 
            onClick={() => setShowForm(true)}
            className="btn-secondary"
          >
            Crear mi primera tarea
          </button>
        </div>
      ) : (
        <div className="tasks-grid">
          {tasks.map(task => (
            <div key={task._id} className={`task-card ${getPriorityColor(task.priority)}`}>
              <div className="task-header">
                <div className="task-title">
                  {getStatusIcon(task.status)}
                  <h3>{task.title}</h3>
                </div>
                <div className="task-actions">
                  <button onClick={() => handleEdit(task)} className="btn-icon">
                    <FaEdit />
                  </button>
                  <button onClick={() => handleDelete(task._id)} className="btn-icon delete">
                    <FaTrash />
                  </button>
                </div>
              </div>

              {task.description && (
                <p className="task-description">{task.description}</p>
              )}

              <div className="task-footer">
                <span className="task-due">
                  Vence: {new Date(task.dueDate).toLocaleDateString()}
                </span>
                <span className={`task-priority priority-${task.priority}`}>
                  {task.priority}
                </span>
                <span className={`task-status status-${task.status}`}>
                  {task.status}
                </span>
              </div>

              {task.tags && task.tags.length > 0 && (
                <div className="task-tags">
                  {task.tags.map((tag, index) => (
                    <span key={index} className="tag">{tag}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TaskList;
