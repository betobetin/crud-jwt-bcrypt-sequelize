// models/Complementario.js
// Modelo Sequelize de Datos Complementarios del usuario: edad, ci,
// direccion, departamento, municipio. Cada usuario tiene, como máximo,
// un registro de datos complementarios (relación 1 a 1).

const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Complementario = sequelize.define(
  'Complementario',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    edad: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: { min: 0, max: 120 },
    },
    ci: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    direccion: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    departamento: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    municipio: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    tableName: 'complementarios',
    timestamps: true,
  }
);

module.exports = Complementario;
