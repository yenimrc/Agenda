const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');

// @route   POST /auth/register
// @desc    Registrar nuevo usuario
// @access  Public
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty().trim(),
  body('role').isIn(['estudiante', 'docente'])
], async (req, res) => {
  try {
    console.log('\n=== INTENTANDO REGISTRO ===');
    console.log('📦 Datos recibidos:', req.body);
    
    // Validar errores
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('❌ Errores de validación:', errors.array());
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, role, career, department } = req.body;
    
    console.log('🔍 Buscando usuario existente con email:', email);

    // Verificar si el usuario ya existe
    let user = await User.findOne({ email });
    if (user) {
      console.log('❌ Usuario ya existe:', user.email);
      return res.status(400).json({ msg: 'El usuario ya existe' });
    }

    console.log('✅ Email disponible, creando usuario...');
    
    // Crear nuevo usuario
    user = new User({
      email,
      password,
      name,
      role,
      career: role === 'estudiante' ? career : undefined,
      department: role === 'docente' ? department : undefined
    });

    console.log('👤 Usuario creado (en memoria):', {
      email: user.email,
      name: user.name,
      role: user.role
    });

    // Intentar guardar
    await user.save();
    
    console.log('💾 Usuario guardado en BD:', {
      id: user.id,
      email: user.email,
      createdAt: user.createdAt
    });

    // Verificar que realmente se guardó
    const savedUser = await User.findById(user.id);
    if (!savedUser) {
      console.error('🚨 CRÍTICO: Usuario no encontrado después de save()');
    } else {
      console.log('✅ Confirmado: Usuario existe en BD con ID:', savedUser.id);
    }

    // Crear JWT
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    console.log('✅ Registro exitoso, enviando respuesta...\n');
    
    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        career: user.career,
        department: user.department
      }
    });

  } catch (error) {
    console.error('🔥 ERROR en registro:', error.message);
    console.error('🔥 Stack:', error.stack);
    
    // Error específico de MongoDB
    if (error.name === 'MongoError' || error.name === 'MongoServerError') {
      console.error('🔥 Error de MongoDB:', error.code, error.message);
    }
    
    res.status(500).json({ 
      msg: 'Error del servidor',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   POST /auth/login
// @desc    Autenticar usuario y obtener token
// @access  Public
router.post('/login', [
  body('email').isEmail().toLowerCase().trim(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    // Buscar usuario
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ msg: 'Credenciales inválidas' });
    }

    // Verificar contraseña
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ msg: 'Credenciales inválidas' });
    }

    // Crear JWT
    const payload = {
      user: {
        id: user.id,
        role: user.role
      }
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        career: user.career,
        department: user.department
      }
    });

  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ msg: 'Error del servidor' });
  }
});

// @route   GET /auth/me
// @desc    Obtener datos del usuario actual
// @access  Private
router.get('/me', async (req, res) => {
  try {
    // Este endpoint requiere middleware de autenticación
    // Lo implementaremos después
    res.json({ msg: 'Endpoint protegido - implementar middleware' });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ msg: 'Error del servidor' });
  }
});

module.exports = router;
