// app.js
// Punto de entrada de la aplicación.

const express = require('express');
const path = require('path');
require('dotenv').config();

const { sequelize } = require('./models'); // ya trae las asociaciones definidas
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const complementariosRoutes = require('./routes/complementariosRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json()); // Para poder leer JSON en el body de las peticiones

// Sirve el frontend estático (carpeta public/) — login, registro, dashboard
app.use(express.static(path.join(__dirname, 'public')));

// Rutas de la API
app.use('/api/auth', authRoutes);              // /api/auth/register  /api/auth/login
app.use('/api', userRoutes);                   // /api/users  /api/users/:id  /api/users/:id/pdf  /api/dashboard
app.use('/api', complementariosRoutes);        // /api/complementarios/:usuarioId

// Manejo de rutas de API no encontradas
app.use('/api', (req, res) => {
  res.status(404).json({ ok: false, mensaje: 'Ruta no encontrada.' });
});

// sequelize.sync({ alter: true }) compara los modelos definidos en /models
// contra las tablas existentes en la base de datos y las ajusta
// automáticamente (agrega columnas/tablas nuevas, como "complementarios")
// sin borrar los datos ya guardados. Solo después de sincronizar se levanta
// el servidor, para evitar recibir peticiones antes de que la BD esté lista.
sequelize
  .sync({ alter: true })
  .then(() => {
    app.listen(PORT, () => console.log(`sevidor esta corriendo en el puerto ${PORT}`));
  })
  .catch((err) => console.log('Error de conexion:', err));
