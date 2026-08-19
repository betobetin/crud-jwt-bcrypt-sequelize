// routes/complementariosRoutes.js
const express = require('express');
const router = express.Router();
const { verificarToken } = require('../middleware/authMiddleware');
const {
  crear,
  obtener,
  actualizar,
  eliminar,
} = require('../controllers/complementariosController');

// Todas requieren un token JWT válido
router.use(verificarToken);

router.post('/complementarios/:usuarioId', crear);
router.get('/complementarios/:usuarioId', obtener);
router.put('/complementarios/:usuarioId', actualizar);
router.delete('/complementarios/:usuarioId', eliminar);

module.exports = router;
