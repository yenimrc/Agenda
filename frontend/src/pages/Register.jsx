import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FaUser, FaLock, FaEnvelope, FaUserTie, FaGraduationCap } from 'react-icons/fa';
import { authService } from '../services/auth';

const Register = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [role, setRole] = useState('estudiante');

  const { register, handleSubmit, watch, formState: { errors } } = useForm();

  const password = watch('password', '');

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      
      // Preparar datos según rol
      const userData = {
        ...data,
        role,
        ...(role === 'estudiante' ? { career: data.career } : { department: data.department })
      };

      await authService.register(userData);
      navigate('/dashboard');
    } catch (err) {
      setError(err.msg || 'Error en el registro');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <FaGraduationCap className="auth-icon" />
          <h1>Crear Cuenta</h1>
          <p>Únete a la Agenda Inteligente</p>
        </div>

        <div className="role-selector">
          <button
            type="button"
            className={`role-btn ${role === 'estudiante' ? 'active' : ''}`}
            onClick={() => setRole('estudiante')}
          >
            <FaGraduationCap /> Estudiante
          </button>
          <button
            type="button"
            className={`role-btn ${role === 'docente' ? 'active' : ''}`}
            onClick={() => setRole('docente')}
          >
            <FaUserTie /> Docente
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-row">
            <div className="form-group">
              <label>
                <FaUser /> Nombre Completo
              </label>
              <input
                type="text"
                {...register('name', { required: 'El nombre es requerido' })}
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-message">{errors.name.message}</span>}
            </div>

            <div className="form-group">
              <label>
                <FaEnvelope /> Email
              </label>
              <input
                type="email"
                {...register('email', { 
                  required: 'El email es requerido',
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: 'Email inválido'
                  }
                })}
                placeholder="tu@universidad.edu"
                className={errors.email ? 'error' : ''}
              />
              {errors.email && <span className="error-message">{errors.email.message}</span>}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>
                <FaLock /> Contraseña
              </label>
              <input
                type="password"
                {...register('password', { 
                  required: 'La contraseña es requerida',
                  minLength: {
                    value: 6,
                    message: 'Mínimo 6 caracteres'
                  }
                })}
                className={errors.password ? 'error' : ''}
              />
              {errors.password && <span className="error-message">{errors.password.message}</span>}
            </div>

            <div className="form-group">
              <label>
                <FaLock /> Confirmar Contraseña
              </label>
              <input
                type="password"
                {...register('confirmPassword', { 
                  required: 'Confirma tu contraseña',
                  validate: value => value === password || 'Las contraseñas no coinciden'
                })}
                className={errors.confirmPassword ? 'error' : ''}
              />
              {errors.confirmPassword && (
                <span className="error-message">{errors.confirmPassword.message}</span>
              )}
            </div>
          </div>

          {role === 'estudiante' ? (
            <div className="form-group">
              <label>
                <FaGraduationCap /> Carrera
              </label>
              <input
                type="text"
                {...register('career', { required: 'La carrera es requerida' })}
                placeholder="Ej: Ingeniería en Sistemas"
                className={errors.career ? 'error' : ''}
              />
              {errors.career && <span className="error-message">{errors.career.message}</span>}
            </div>
          ) : (
            <div className="form-group">
              <label>
                <FaUserTie /> Departamento
              </label>
              <input
                type="text"
                {...register('department', { required: 'El departamento es requerido' })}
                placeholder="Ej: Ciencias de la Computación"
                className={errors.department ? 'error' : ''}
              />
              {errors.department && <span className="error-message">{errors.department.message}</span>}
            </div>
          )}

          {error && <div className="auth-error">{error}</div>}

          <button 
            type="submit" 
            className="btn-primary auth-btn"
            disabled={loading}
          >
            {loading ? 'Creando cuenta...' : 'Registrarse'}
          </button>

          <div className="auth-links">
            <p>
              ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Register;