import api from './api';

export const taskService = {
  // Obtener todas las tareas
  async getAll() {
    try {
      const response = await api.get('/tasks');
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener tareas' };
    }
  },

  // Obtener una tarea por ID
  async getById(id) {
    try {
      const response = await api.get(`/tasks/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al obtener la tarea' };
    }
  },

  // Crear nueva tarea
  async create(taskData) {
    try {
      const response = await api.post('/tasks', taskData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al crear tarea' };
    }
  },

  // Actualizar tarea
  async update(id, taskData) {
    try {
      const response = await api.put(`/tasks/${id}`, taskData);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al actualizar tarea' };
    }
  },

  // Eliminar tarea
  async delete(id) {
    try {
      const response = await api.delete(`/tasks/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error al eliminar tarea' };
    }
  },

  // Filtrar tareas por estado
  async getByStatus(status) {
    try {
      const tasks = await this.getAll();
      return tasks.filter(task => task.status === status);
    } catch (error) {
      throw error;
    }
  }
};