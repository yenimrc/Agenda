import React, { useState, useEffect } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { taskService } from '../services/tasks';
import './CalendarView.css';

// Configurar moment en español
moment.locale('es');
const localizer = momentLocalizer(moment);

const CalendarView = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('month'); // 'month', 'week', 'day', 'agenda'
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    loadTasksForCalendar();
  }, []);

  const loadTasksForCalendar = async () => {
    try {
      setLoading(true);
      const tasks = await taskService.getAll();
      
      // Convertir tareas a eventos para el calendario
      const calendarEvents = tasks.map(task => ({
        id: task._id,
        title: task.title,
        start: new Date(task.dueDate),
        end: new Date(new Date(task.dueDate).getTime() + 60 * 60 * 1000), // 1 hora después
        allDay: false,
        resource: task,
        color: getEventColor(task.priority, task.status)
      }));
      
      setEvents(calendarEvents);
    } catch (error) {
      console.error('Error cargando tareas para calendario:', error);
    } finally {
      setLoading(false);
    }
  };

  const getEventColor = (priority, status) => {
    if (status === 'completada') return '#48bb78'; // Verde
    if (status === 'en_progreso') return '#4299e1'; // Azul
    
    switch (priority) {
      case 'alta': return '#f56565'; // Rojo
      case 'media': return '#ed8936'; // Naranja
      case 'baja': return '#38b2ac'; // Teal
      default: return '#667eea'; // Morado
    }
  };

  const handleSelectEvent = (event) => {
    alert(`Tarea: ${event.title}\nFecha: ${moment(event.start).format('LL')}\nEstado: ${event.resource.status}\nPrioridad: ${event.resource.priority}`);
  };

  const handleSelectSlot = (slotInfo) => {
    const startDate = moment(slotInfo.start).format('YYYY-MM-DD');
    window.location.href = `/tasks?new=true&date=${startDate}`;
  };

  const handleViewChange = (newView) => {
    setView(newView);
  };

  const handleNavigate = (newDate) => {
    setDate(newDate);
  };

  if (loading) {
    return <div className="calendar-loading">Cargando calendario...</div>;
  }

  const eventStyleGetter = (event) => {
    const backgroundColor = event.color || '#667eea';
    const style = {
      backgroundColor,
      borderRadius: '4px',
      opacity: 0.8,
      color: 'white',
      border: '0px',
      display: 'block'
    };
    return { style };
  };

  return (
    <div className="calendar-container">
      <div className="calendar-header">
        <h2>📅 Calendario de Actividades</h2>
        <div className="calendar-controls">
          <button 
            onClick={() => handleNavigate(new Date())}
            className="btn-calendar today"
          >
            Hoy
          </button>
          <div className="view-selector">
            <button 
              className={view === 'month' ? 'active' : ''}
              onClick={() => handleViewChange('month')}
            >
              Mes
            </button>
            <button 
              className={view === 'week' ? 'active' : ''}
              onClick={() => handleViewChange('week')}
            >
              Semana
            </button>
            <button 
              className={view === 'day' ? 'active' : ''}
              onClick={() => handleViewChange('day')}
            >
              Día
            </button>
            <button 
              className={view === 'agenda' ? 'active' : ''}
              onClick={() => handleViewChange('agenda')}
            >
              Agenda
            </button>
          </div>
        </div>
      </div>

      <div className="calendar-wrapper">
        <Calendar
          localizer={localizer}
          events={events}
          startAccessor="start"
          endAccessor="end"
          style={{ height: 600 }}
          view={view}
          date={date}
          onView={handleViewChange}
          onNavigate={handleNavigate}
          onSelectEvent={handleSelectEvent}
          onSelectSlot={handleSelectSlot}
          selectable
          eventPropGetter={eventStyleGetter}
          messages={{
            today: 'Hoy',
            previous: 'Atrás',
            next: 'Siguiente',
            month: 'Mes',
            week: 'Semana',
            day: 'Día',
            agenda: 'Agenda',
            date: 'Fecha',
            time: 'Hora',
            event: 'Evento',
            noEventsInRange: 'No hay actividades en este período'
          }}
          formats={{
            dateFormat: 'D',
            dayFormat: (date, culture, localizer) => 
              localizer.format(date, 'dddd D', culture),
            monthHeaderFormat: (date, culture, localizer) =>
              localizer.format(date, 'MMMM YYYY', culture),
            dayHeaderFormat: (date, culture, localizer) =>
              localizer.format(date, 'dddd D', culture),
            dayRangeHeaderFormat: ({ start, end }, culture, localizer) =>
              `${localizer.format(start, 'D MMM', culture)} - ${localizer.format(end, 'D MMM', culture)}`
          }}
        />
      </div>

      <div className="calendar-legend">
        <div className="legend-title">Leyenda:</div>
        <div className="legend-items">
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: '#f56565' }}></span>
            <span>Alta prioridad</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: '#ed8936' }}></span>
            <span>Media prioridad</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: '#38b2ac' }}></span>
            <span>Baja prioridad</span>
          </div>
          <div className="legend-item">
            <span className="legend-color" style={{ backgroundColor: '#48bb78' }}></span>
            <span>Completada</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
