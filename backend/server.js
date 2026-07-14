const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const salasRouter = require('./rutas/salas');
const funcionesRouter = require('./rutas/funciones');
const crearRouterPeliculas = require('./rutas/peliculas');
const ocupacionRouter = require('./rutas/ocupacion');

const app = express();
const PORT = process.env.PORT || 3001; // Cambia el puerto para evitar conflicto

// Middlewares
app.use(cors());
app.use(express.json());

// Servir archivos estáticos del frontend (si los tienes en la misma carpeta)
app.use(express.static(path.join(__dirname, '../frontend')));

// Cargar datos desde peliculas.json
const rutaArchivoJSON = path.join(__dirname, 'datos', 'peliculas.json');
const contenidoJSON = fs.readFileSync(rutaArchivoJSON, 'utf-8');
let peliculas = JSON.parse(contenidoJSON);

console.log(`✅ Se cargaron ${peliculas.length} películas desde peliculas.json`);

// Rutas
app.use('/api/peliculas', crearRouterPeliculas(peliculas));
app.use('/api/salas', salasRouter);
app.use('/api/funciones', funcionesRouter);
app.use('/api/ocupacion', ocupacionRouter);

// Ruta de bienvenida
app.get('/', (req, res) => {
  res.json({
    mensaje: 'API de Cartelera de Cine',
    endpoints: {
      'GET /api/peliculas': 'Obtener todas las películas',
      'GET /api/peliculas/cartelera': 'Obtener películas en cartelera',
      'GET /api/peliculas/proximamente': 'Obtener películas próximamente',
      'GET /api/peliculas/:id': 'Obtener una película por ID',
      'GET /api/peliculas/:id/horarios': 'Obtener horarios de una película',
      'POST /api/peliculas': 'Crear una nueva película',
      'PUT /api/peliculas/:id': 'Actualizar una película',
      'DELETE /api/peliculas/:id': 'Eliminar una película'
    }
  });
});

// backend/server.js - Endpoint de limpieza (solo para pruebas)
app.delete('/api/ocupacion/clear', (req, res) => {
  const ocupadosPath = path.join(__dirname, 'datos', 'funciones-ocupadas.json');
  fs.writeFileSync(ocupadosPath, JSON.stringify([], null, 2));
  res.json({ mensaje: 'Todas las ocupaciones fueron eliminadas' });
});


app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});