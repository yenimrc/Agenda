import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  FaTasks, FaCalendarAlt, FaBell, FaStickyNote, 
  FaCheckCircle, FaClock, FaExclamationTriangle,
  FaUserGraduate, FaChalkboardTeacher, FaPlus,
  FaCalendarDay, FaListUl, FaChartBar, FaSignOutAlt
} from 'react-icons/fa';
import { taskService } from '../services/tasks';
import { authService } from '../services/auth';
import './Dashboard.css';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
    urgent: 0
  });
  const [loading, setLoading] = useState(true);
  const user = authService.getCurrentUser();
  const navigate = useNavigate();

  useEffect(() => {
    loadTasks();
  }, []);

  // Función para cerrar sesión
  const handleLogout = () => {
    authService.logout();
    navigate('/login');
  };

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await taskService.getAll();
      setTasks(data);
      
      // Calcular estadísticas mejoradas
      const today = new Date();
      const urgentTasks = data.filter(task => {
        const dueDate = new Date(task.dueDate);
        const daysDiff = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));
        return daysDiff <= 3 && task.status !== 'completada';
      });

      const stats = {
        total: data.length,
        pending: data.filter(t => t.status === 'pendiente').length,
        inProgress: data.filter(t => t.status === 'en_progreso').length,
        completed: data.filter(t => t.status === 'completada').length,
        urgent: urgentTasks.length
      };
      setStats(stats);
    } catch (error) {
      console.error('Error cargando tareas:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUpcomingTasks = () => {
    const today = new Date();
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);
    
    return tasks
      .filter(task => {
        const dueDate = new Date(task.dueDate);
        return dueDate >= today && dueDate <= nextWeek && task.status !== 'completada';
      })
      .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
      .slice(0, 5);
  };

  const getRecentTasks = () => {
    return tasks
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 3);
  };

  if (loading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Cargando tu dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Header con bienvenida y botón de salir */}
      <header className="dashboard-header">
        <div className="welcome-section">
          <h1>¡Hola, {user?.name}! 👋</h1>
          <p className="welcome-subtitle">
            {user?.role === 'estudiante' ? (
              <>Estudiante de <span className="highlight">{user?.career}</span></>
            ) : (
              <>Docente del <span className="highlight">{user?.department}</span></>
            )}
            <span className="welcome-date"> · {new Date().toLocaleDateString('es-ES', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </p>
        </div>
        
        {/* BOTÓN DE SALIR EN EL HEADER */}
        <div className="header-actions">
          <button onClick={handleLogout} className="btn-logout">
            <FaSignOutAlt /> Cerrar Sesión
          </button>
        </div>
      </header>

      {/* Estadísticas */}
      <div className="stats-grid">
        <div className="stat-card stat-total">
          <div className="stat-icon">
            <FaTasks />
          </div>
          <div className="stat-content">
            <h3>{stats.total}</h3>
            <p>Total de Tareas</p>
          </div>
        </div>

        <div className="stat-card stat-pending">
          <div className="stat-icon">
            <FaExclamationTriangle />
          </div>
          <div className="stat-content">
            <h3>{stats.pending}</h3>
            <p>Pendientes</p>
          </div>
        </div>

        <div className="stat-card stat-progress">
          <div className="stat-icon">
            <FaClock />
          </div>
          <div className="stat-content">
            <h3>{stats.inProgress}</h3>
            <p>En Progreso</p>
          </div>
        </div>

        <div className="stat-card stat-completed">
          <div className="stat-icon">
            <FaCheckCircle />
          </div>
          <div className="stat-content">
            <h3>{stats.completed}</h3>
            <p>Completadas</p>
          </div>
        </div>

        <div className="stat-card stat-urgent">
          <div className="stat-icon">
            <FaBell />
          </div>
          <div className="stat-content">
            <h3>{stats.urgent}</h3>
            <p>Urgentes</p>
            <small>Vencen en ≤ 3 días</small>
          </div>
        </div>
      </div>

      {/* Contenido principal - 2 columnas */}
      <div className="dashboard-content">
        {/* Columna izquierda */}
        <div className="content-left">
          {/* Próximas tareas */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3><FaCalendarDay /> Próximas Tareas</h3>
              <Link to="/tasks" className="view-all">Ver todas →</Link>
            </div>
            
            {getUpcomingTasks().length > 0 ? (
              <div className="tasks-list">
                {getUpcomingTasks().map(task => (
                  <div key={task._id} className="task-item">
                    <div className="task-checkbox">
                      <input 
                        type="checkbox" 
                        checked={task.status === 'completada'}
                        readOnly 
                      />
                    </div>
                    <div className="task-details">
                      <h4>{task.title}</h4>
                      <div className="task-meta">
                        <span className={`priority-badge priority-${task.priority}`}>
                          {task.priority}
                        </span>
                        <span className="task-date">
                          <FaCalendarAlt /> {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="task-actions">
                      <Link to={`/tasks?edit=${task._id}`} className="btn-edit">
                        Editar
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <p>🎉 ¡No hay tareas próximas! Todo está bajo control.</p>
                <Link to="/tasks?new=true" className="btn-outline">
                  <FaPlus /> Crear primera tarea
                </Link>
              </div>
            )}
          </div>

          {/* Tareas recientes */}
          <div className="dashboard-card">
            <div className="card-header">
              <h3><FaListUl /> Tareas Recientes</h3>
            </div>
            <div className="recent-tasks">
              {getRecentTasks().map(task => (
                <div key={task._id} className="recent-task">
                  <span className="recent-task-title">{task.title}</span>
                  <span className={`status-badge status-${task.status}`}>
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Columna derecha */}
        <div className="content-right">
          {/* Acciones rápidas */}
          <div className="dashboard-card">
            <h3>⚡ Acciones Rápidas</h3>
            <div className="quick-actions">
              <Link to="/tasks?new=true" className="quick-action">
                <div className="action-icon">
                  <FaPlus />
                </div>
                <div className="action-text">
                  <h4>Nueva Tarea</h4>
                  <p>Agregar nueva tarea</p>
                </div>
              </Link>

              <Link to="/calendar" className="quick-action">
                <div className="action-icon">
                  <FaCalendarAlt />
                </div>
                <div className="action-text">
                  <h4>Ver Calendario</h4>
                  <p>Vista mensual/semanal</p>
                </div>
              </Link>

              <Link to="/reminders" className="quick-action">
                <div className="action-icon">
                  <FaBell />
                </div>
                <div className="action-text">
                  <h4>Recordatorios</h4>
                  <p>Configurar alertas</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Estadísticas detalladas */}
          <div className="dashboard-card">
            <h3><FaChartBar /> Resumen</h3>
            <div className="progress-summary">
              <div className="progress-item">
                <span>Completadas</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill" 
                    style={{ width: `${(stats.completed / stats.total) * 100 || 0}%` }}
                  ></div>
                </div>
                <span>{stats.completed}/{stats.total}</span>
              </div>
              
              <div className="progress-item">
                <span>En progreso</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill progress" 
                    style={{ width: `${(stats.inProgress / stats.total) * 100 || 0}%` }}
                  ></div>
                </div>
                <span>{stats.inProgress}/{stats.total}</span>
              </div>
              
              <div className="progress-item">
                <span>Pendientes</span>
                <div className="progress-bar">
                  <div 
                    className="progress-fill pending" 
                    style={{ width: `${(stats.pending / stats.total) * 100 || 0}%` }}
                  ></div>
                </div>
                <span>{stats.pending}/{stats.total}</span>
              </div>
            </div>
          </div>

          {/* Info del usuario CON BOTÓN DE SALIR */}
          <div className="dashboard-card user-info">
            <h3>👤 Tu Perfil</h3>
            <div className="user-details">
              <div className="user-avatar">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="user-data">
                <h4>{user?.name}</h4>
                <p>{user?.email}</p>
                <p className="user-role">
                  {user?.role === 'estudiante' ? '🎓 Estudiante' : '👨‍🏫 Docente'}
                </p>
                {user?.career && <p><strong>Carrera:</strong> {user.career}</p>}
                {user?.department && <p><strong>Departamento:</strong> {user.department}</p>}
              </div>
            </div>
            
            
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
