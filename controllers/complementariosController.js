// controllers/complementariosController.js
// CRUD de "Datos Complementarios" de un usuario: edad, ci, direccion,
// departamento, municipio. Cada usuario tiene un único registro asociado
// (relación 1 a 1 vía Usuario.hasOne(Complementario), ver models/index.js).
//
// Todas las rutas están protegidas por JWT (ver routes/complementariosRoutes.js)
// y trabajan sobre /api/complementarios/:usuarioId

const { Usuario, Complementario } = require('../models');

// Valida que el usuario dueño de los datos complementarios exista
async function usuarioExiste(usuarioId) {
  return Usuario.findByPk(usuarioId);
}

// POST /api/complementarios/:usuarioId
// Crea los datos complementarios de un usuario (si ya existen, devuelve error;
// para modificarlos se debe usar PUT).
async function crear(req, res) {
  try {
    const { usuarioId } = req.params;
    const { edad, ci, direccion, departamento, municipio } = req.body;

    if (!edad || !ci || !direccion || !departamento || !municipio) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Todos los campos son obligatorios: edad, ci, direccion, departamento, municipio',
      });
    }

    const usuario = await usuarioExiste(usuarioId);
    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'El usuario indicado no existe.' });
    }

    const existente = await Complementario.findOne({ where: { usuarioId } });
    if (existente) {
      return res.status(409).json({
        ok: false,
        mensaje: 'Este usuario ya tiene datos complementarios registrados. Usa PUT para actualizarlos.',
      });
    }

    const nuevo = await Complementario.create({
      edad,
      ci,
      direccion,
      departamento,
      municipio,
      usuarioId,
    });

    return res.status(201).json({ ok: true, mensaje: 'Datos complementarios registrados.', complementario: nuevo });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, mensaje: 'Error al registrar datos complementarios.', error: error.message });
  }
}

// GET /api/complementarios/:usuarioId
async function obtener(req, res) {
  const { usuarioId } = req.params;

  const complementario = await Complementario.findOne({ where: { usuarioId } });
  if (!complementario) {
    return res.status(404).json({ ok: false, mensaje: 'Este usuario no tiene datos complementarios registrados.' });
  }
  return res.status(200).json({ ok: true, complementario });
}

// PUT /api/complementarios/:usuarioId
// Actualiza los datos complementarios; si no existen todavía, los crea (upsert).
async function actualizar(req, res) {
  try {
    const { usuarioId } = req.params;
    const { edad, ci, direccion, departamento, municipio } = req.body;

    const usuario = await usuarioExiste(usuarioId);
    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'El usuario indicado no existe.' });
    }

    let complementario = await Complementario.findOne({ where: { usuarioId } });

    if (!complementario) {
      // Si no existe, se crea directamente con lo que venga en el body
      if (!edad || !ci || !direccion || !departamento || !municipio) {
        return res.status(400).json({
          ok: false,
          mensaje: 'No existen datos complementarios previos; para crearlos se requieren todos los campos: edad, ci, direccion, departamento, municipio',
        });
      }
      complementario = await Complementario.create({ edad, ci, direccion, departamento, municipio, usuarioId });
      return res.status(201).json({ ok: true, mensaje: 'Datos complementarios creados.', complementario });
    }

    await complementario.update({ edad, ci, direccion, departamento, municipio });
    return res.status(200).json({ ok: true, mensaje: 'Datos complementarios actualizados.', complementario });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar datos complementarios.', error: error.message });
  }
}

// DELETE /api/complementarios/:usuarioId
async function eliminar(req, res) {
  const { usuarioId } = req.params;

  const complementario = await Complementario.findOne({ where: { usuarioId } });
  if (!complementario) {
    return res.status(404).json({ ok: false, mensaje: 'Este usuario no tiene datos complementarios registrados.' });
  }

  await complementario.destroy();
  return res.status(200).json({ ok: true, mensaje: 'Datos complementarios eliminados.' });
}

module.exports = { crear, obtener, actualizar, eliminar };
