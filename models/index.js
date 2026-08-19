// models/index.js
// Punto central donde se declaran las asociaciones entre modelos.
// Un Usuario tiene un (1) registro de datos complementarios, y ese
// registro pertenece a un Usuario. La FK "usuarioId" se crea automáticamente
// en la tabla "complementarios".

const sequelize = require('../config/database');
const Usuario = require('./Usuario');
const Complementario = require('./Complementario');

Usuario.hasOne(Complementario, {
  foreignKey: 'usuarioId',
  onDelete: 'CASCADE', // si se borra el usuario, se borran sus datos complementarios
});
Complementario.belongsTo(Usuario, {
  foreignKey: 'usuarioId',
});

module.exports = { sequelize, Usuario, Complementario };
