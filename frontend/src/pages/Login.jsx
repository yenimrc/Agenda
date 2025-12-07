import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { FaUser, FaLock, FaUniversity } from 'react-icons/fa';
import { authService } from '../services/auth';

const Login = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      setLoading(true);
      setError('');
      await authService.login(data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.msg || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <FaUniversity className="auth-icon" />
          <h1>Agenda Inteligente</h1>
          <p>Para estudiantes y docentes</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="auth-form">
          <div className="form-group">
            <label>
              <FaUser /> Email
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
              placeholder="••••••••"
              className={errors.password ? 'error' : ''}
            />
            {errors.password && <span className="error-message">{errors.password.message}</span>}
          </div>

          {error && <div className="auth-error">{error}</div>}

          <button 
            type="submit" 
            className="btn-primary auth-btn"
            disabled={loading}
          >
            {loading ? 'Iniciando sesión...' : 'Ingresar'}
          </button>

          <div className="auth-links">
            <p>
              ¿No tienes cuenta? <Link to="/register">Regístrate aquí</Link>
            </p>
            <p className="demo-credentials">
                Demo Alumno: estudiante@universidad.edu / estudiante123<br/>
                Demo Docente: profesor@universidad.edu / docente123
            </p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
