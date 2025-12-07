import api from './api';

export const authService = {
  // Registrar nuevo usuario
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
      return response.data;
    } catch (error) {
      throw error.response?.data || { message: 'Error en el registro' };
    }
  },

  // Iniciar sesión
  async login(credentials) {
    try {
    console.log('Intentando login con:', credentials);
    console.log('API URL:', process.env.REACT_APP_API_URL);
    
    const response = await api.post('/auth/login', credentials);
    console.log('Respuesta login:', response.data);
    
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data.user));
      console.log('Token guardado:', response.data.token);
      console.log('Usuario guardado:', response.data.user);
    }
    return response.data;
  } catch (error) {
    console.error('Error en login:', error);
    console.error('Respuesta error:', error.response);
    throw error.response?.data || { message: 'Error en el login' };
  }
},

  // Cerrar sesión
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  },

  // Obtener usuario actual
  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    if (userStr) {
      return JSON.parse(userStr);
    }
    return null;
  },

  // Verificar si está autenticado
  isAuthenticated() {
    return !!localStorage.getItem('token');
  },

  // Obtener token
  getToken() {
    return localStorage.getItem('token');
  }
};
