// middleware/authMiddleware.js
// Middleware que protege rutas verificando el token JWT enviado en el header
// "Authorization: Bearer <token>". Si es válido, agrega la info del usuario
// (payload del token) a req.user y deja pasar la petición.

const jwt = require('jsonwebtoken');
require('dotenv').config();

function verificarToken(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ ok: false, mensaje: 'No se proporcionó un token. Encabezado Authorization requerido.' });
  }

  // Se espera el formato: "Bearer eyJhbGciOi..."
  const partes = authHeader.split(' ');
  if (partes.length !== 2 || partes[0] !== 'Bearer') {
    return res.status(401).json({ ok: false, mensaje: 'Formato de token inválido. Use: Bearer <token>' });
  }

  const token = partes[1];

  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ ok: false, mensaje: 'Token inválido o expirado.' });
    }
    req.user = decoded; // { id, correo, nombres, rol, iat, exp }
    next();
  });
}

// Middleware opcional para restringir por rol, ej: soloRol('admin')
function soloRol(...rolesPermitidos) {
  return (req, res, next) => {
    if (!req.user || !rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({ ok: false, mensaje: 'No tiene permisos suficientes para esta acción.' });
    }
    next();
  };
}

module.exports = { verificarToken, soloRol };
