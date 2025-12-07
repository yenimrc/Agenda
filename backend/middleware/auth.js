const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
  // Obtener token del header
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ msg: 'No hay token, autorización denegada' });
  }

  try {
    // Verificar token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user; // { id: '...', role: '...' }
    next();
  } catch (err) {
    console.error('Token inválido:', err.message);
    res.status(401).json({ msg: 'Token no válido' });
  }
};

module.exports = authMiddleware;
