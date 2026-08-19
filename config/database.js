// config/database.js
// Instancia de Sequelize. Se usa SQLite como motor (un solo archivo,
// no requiere instalar un servidor de base de datos aparte).
//
// Si en algún momento se quiere migrar a MySQL o PostgreSQL, solo hay que
// cambiar este archivo (dialect, host, usuario, password, etc.) — el resto
// del proyecto (modelos, controladores) no cambia porque Sequelize abstrae
// el motor de base de datos.

const { Sequelize } = require('sequelize');
const path = require('path');
require('dotenv').config();

const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: path.join(__dirname, '..', 'database.sqlite'),
  logging: false, // poner console.log para ver las queries SQL generadas
});

module.exports = sequelize;
