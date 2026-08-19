// models/Usuario.js
// Modelo Sequelize de Usuario: paterno, materno, nombres, ci, telefono,
// correo, password, rol.

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Usuario = sequelize.define(
  'Usuario',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    paterno: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    materno: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    nombres: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ci: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    telefono: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    correo: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: { isEmail: true },
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false, // se guarda siempre hasheado con bcrypt, nunca en texto plano
    },
    rol: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'usuario',
    },
  },
  {
    tableName: 'usuarios',
    timestamps: true, // agrega createdAt / updatedAt automáticamente
  }
);

module.exports = Usuario;
