// controllers/authController.js
// Lógica de registro (hash de password con bcrypt) y login (comparación de
// password + generación de token JWT), usando el modelo Sequelize Usuario.

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { Usuario } = require('../models');
require('dotenv').config();

const SALT_ROUNDS = 10;

// POST /api/auth/register
async function registrar(req, res) {
  try {
    const { paterno, materno, nombres, ci, telefono, correo, password, rol } = req.body;

    if (!paterno || !materno || !nombres || !ci || !telefono || !correo || !password) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Todos los campos son obligatorios: paterno, materno, nombres, ci, telefono, correo, password',
      });
    }

    // Verificar que no exista ya el correo o el CI
    const existente = await Usuario.findOne({ where: { [Op.or]: [{ correo }, { ci }] } });
    if (existente) {
      return res.status(409).json({ ok: false, mensaje: 'Ya existe un usuario registrado con ese correo o CI.' });
    }

    // Hasheamos el password antes de guardarlo (nunca se guarda en texto plano)
    const passwordHasheado = await bcrypt.hash(password, SALT_ROUNDS);

    const nuevoUsuario = await Usuario.create({
      paterno,
      materno,
      nombres,
      ci,
      telefono,
      correo,
      password: passwordHasheado,
      rol: rol || 'usuario',
    });

    // No devolvemos el password en la respuesta
    const { password: _omit, ...usuarioSinPassword } = nuevoUsuario.toJSON();

    return res.status(201).json({
      ok: true,
      mensaje: 'Usuario registrado correctamente.',
      usuario: usuarioSinPassword,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, mensaje: 'Error en el servidor al registrar usuario.', error: error.message });
  }
}

// POST /api/auth/login
async function login(req, res) {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({ ok: false, mensaje: 'Correo y password son obligatorios.' });
    }

    const usuario = await Usuario.findOne({ where: { correo } });
    if (!usuario) {
      return res.status(401).json({ ok: false, mensaje: 'Credenciales inválidas.' });
    }

    const passwordValido = await bcrypt.compare(password, usuario.password);
    if (!passwordValido) {
      return res.status(401).json({ ok: false, mensaje: 'Credenciales inválidas.' });
    }

    const payload = {
      id: usuario.id,
      correo: usuario.correo,
      nombres: usuario.nombres,
      paterno: usuario.paterno,
      rol: usuario.rol,
    };

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });

    return res.status(200).json({
      ok: true,
      mensaje: 'Login exitoso.',
      token,
      usuario: payload,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ ok: false, mensaje: 'Error en el servidor al iniciar sesión.', error: error.message });
  }
}

module.exports = { registrar, login };
