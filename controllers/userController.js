// controllers/userController.js
// CRUD de usuarios (protegido por JWT) + endpoint del dashboard, usando
// el modelo Sequelize Usuario.

const bcrypt = require('bcrypt');
const fs = require('fs');
const path = require('path');
const { Usuario, Complementario } = require('../models');

const SALT_ROUNDS = 10;
const ATRIBUTOS_PUBLICOS = ['id', 'paterno', 'materno', 'nombres', 'ci', 'telefono', 'correo', 'rol', 'createdAt', 'updatedAt'];

// GET /api/users
async function obtenerTodos(req, res) {
  const usuarios = await Usuario.findAll({
    attributes: ATRIBUTOS_PUBLICOS,
    order: [['id', 'DESC']],
  });
  return res.status(200).json({ ok: true, total: usuarios.length, usuarios });
}

// GET /api/users/:id
async function obtenerPorId(req, res) {
  const usuario = await Usuario.findByPk(req.params.id, {
    attributes: ATRIBUTOS_PUBLICOS,
    include: [{ model: Complementario }], // incluye datos complementarios si existen
  });
  if (!usuario) {
    return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado.' });
  }
  return res.status(200).json({ ok: true, usuario });
}

// PUT /api/users/:id
async function actualizar(req, res) {
  try {
    const { id } = req.params;
    const usuario = await Usuario.findByPk(id);
    if (!usuario) {
      return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado.' });
    }

    const datos = { ...req.body };
    if (datos.password) {
      datos.password = await bcrypt.hash(datos.password, SALT_ROUNDS);
    } else {
      delete datos.password; // no sobreescribir con vacío
    }

    await usuario.update(datos);
    const { password: _omit, ...usuarioSinPassword } = usuario.toJSON();

    return res.status(200).json({ ok: true, mensaje: 'Usuario actualizado.', usuario: usuarioSinPassword });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, mensaje: 'Error al actualizar usuario.', error: error.message });
  }
}

// DELETE /api/users/:id
async function eliminar(req, res) {
  const { id } = req.params;
  const usuario = await Usuario.findByPk(id);
  if (!usuario) {
    return res.status(404).json({ ok: false, mensaje: 'Usuario no encontrado.' });
  }
  await usuario.destroy(); // gracias a onDelete: CASCADE, borra también sus datos complementarios
  return res.status(200).json({ ok: true, mensaje: 'Usuario eliminado correctamente.' });
}

// GET /api/dashboard
// Ruta protegida: solo accesible con un token JWT válido (login previo).
function dashboard(req, res) {
  const { nombres, paterno, rol, correo } = req.user;

  const plantilla = fs.readFileSync(path.join(__dirname, '..', 'views', 'dashboard.html'), 'utf-8');

  const html = plantilla
    .replace('{{nombre}}', `${nombres} ${paterno}`)
    .replace('{{rol}}', rol)
    .replace('{{correo}}', correo);

  res.setHeader('Content-Type', 'text/html');
  return res.status(200).send(html);
}

module.exports = { obtenerTodos, obtenerPorId, actualizar, eliminar, dashboard };
