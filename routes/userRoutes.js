// routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { verificarToken, soloRol } = require('../middleware/authMiddleware');
const {
  obtenerTodos,
  obtenerPorId,
  actualizar,
  eliminar,
  dashboard,
} = require('../controllers/userController');
const { generarPDF } = require('../controllers/pdfController');

// Todas las rutas de abajo requieren un token JWT válido
router.use(verificarToken);

// CRUD
router.get('/users', obtenerTodos);
router.get('/users/:id', obtenerPorId);
router.put('/users/:id', actualizar);
// Solo un "admin" puede eliminar usuarios
router.delete('/users/:id', soloRol('admin'), eliminar);

// PDF con ficha del usuario (datos personales + datos complementarios)
router.get('/users/:id/pdf', generarPDF);

// Dashboard (página de bienvenida tras autenticarse)
router.get('/dashboard', dashboard);

module.exports = router;
