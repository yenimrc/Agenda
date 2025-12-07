import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { taskService } from '../services/tasks';

const TaskForm = ({ task, onSubmit, onCancel }) => {
  const isEditing = !!task;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Función para convertir tags entre string y array
  const formatTagsForForm = (tags) => {
    if (!tags || tags.length === 0) return '';
    if (Array.isArray(tags)) {
      return tags.join(', '); // Array → String
    }
    return tags; // Ya es string
  };

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: task ? {
      ...task,
      tags: formatTagsForForm(task.tags), // Convertir array a string
      dueDate: task.dueDate ? task.dueDate.split('T')[0] : new Date().toISOString().split('T')[0]
    } : {
      title: '',
      description: '',
      dueDate: new Date().toISOString().split('T')[0],
      priority: 'media',
      status: 'pendiente',
      category: 'académica',
      subject: '',
      tags: ''
    }
  });

  useEffect(() => {
    if (task) {
      reset({
        ...task,
        tags: formatTagsForForm(task.tags),
        dueDate: task.dueDate ? task.dueDate.split('T')[0] : new Date().toISOString().split('T')[0]
      });
    }
  }, [task, reset]);

  const onSubmitForm = async (data) => {
    try {
      setLoading(true);
      setError('');

      // Convertir tags de string a array (manejar array existente también)
      let tagsArray = [];
      if (data.tags) {
        if (Array.isArray(data.tags)) {
          tagsArray = data.tags;
        } else {
          tagsArray = data.tags.split(',').map(t => t.trim()).filter(t => t);
        }
      }

      // Formatear fecha correctamente
      const dueDateISO = new Date(data.dueDate + 'T12:00:00').toISOString();

      const taskData = {
        title: data.title,
        description: data.description || '',
        dueDate: dueDateISO,
        status: data.status || 'pendiente',
        priority: data.priority || 'media',
        category: data.category || 'académica',
        subject: data.subject || '',
        tags: tagsArray
      };


      if (isEditing) {
        await taskService.update(task._id, taskData);
      } else {
        await taskService.create(taskData);
      }

      onSubmit();
    } catch (err) {
      console.error('Error detallado:', err);
      setError(err.message || 'Error al guardar la tarea');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="task-form-overlay">
      <div className="task-form-container">
        <h2>{isEditing ? 'Editar Tarea' : 'Nueva Tarea'}</h2>

        <form onSubmit={handleSubmit(onSubmitForm)} className="task-form">
          <div className="form-group">
            <label>Título *</label>
            <input
              type="text"
              {...register('title', { required: 'El título es requerido' })}
              className={errors.title ? 'error' : ''}
            />
            {errors.title && <span className="error-message">{errors.title.message}</span>}
          </div>

          <div className="form-group">
            <label>Descripción</label>
            <textarea
              rows="3"
              {...register('description')}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Fecha de Vencimiento *</label>
              <input
                type="date"
                {...register('dueDate', { required: 'La fecha es requerida' })}
                className={errors.dueDate ? 'error' : ''}
              />
              {errors.dueDate && <span className="error-message">{errors.dueDate.message}</span>}
            </div>

            <div className="form-group">
              <label>Prioridad</label>
              <select {...register('priority')}>
                <option value="baja">Baja</option>
                <option value="media">Media</option>
                <option value="alta">Alta</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Estado</label>
              <select {...register('status')}>
                <option value="pendiente">Pendiente</option>
                <option value="en_progreso">En Progreso</option>
                <option value="completada">Completada</option>
              </select>
            </div>

            <div className="form-group">
              <label>Categoría</label>
              <select {...register('category')}>
                <option value="académica">Académica</option>
                <option value="personal">Personal</option>
                <option value="laboral">Laboral</option>
                <option value="otros">Otros</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Materia/Asignatura</label>
            <input
              type="text"
              {...register('subject')}
              placeholder="Ej: Desarrollo Web, Matemáticas"
            />
          </div>

          <div className="form-group">
            <label>Etiquetas (separadas por comas)</label>
            <input
              type="text"
              {...register('tags')}
              placeholder="Ej: proyecto, examen, importante"
            />
          </div>

          {error && <div className="form-error">{error}</div>}

          <div className="form-actions">
            <button 
              type="button" 
              onClick={onCancel}
              className="btn-secondary"
              disabled={loading}
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="btn-primary"
              disabled={loading}
            >
              {loading ? 'Guardando...' : isEditing ? 'Actualizar' : 'Crear Tarea'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;
