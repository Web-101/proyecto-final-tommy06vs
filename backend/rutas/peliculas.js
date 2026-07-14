const express = require('express');

module.exports = function crearRouterPeliculas(peliculas) {
  const router = express.Router();

  // GET /api/peliculas -> obtener todas las películas
  router.get('/', (req, res) => {
    res.json(peliculas);
  });

  // GET /api/peliculas/:id -> obtener una película por id
  router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const pelicula = peliculas.find(p => p.id === id);
    if (!pelicula) {
      return res.status(404).json({ mensaje: 'Película no encontrada' });
    }
    res.json(pelicula);
  });

  // GET /api/peliculas/cartelera -> solo películas estado cartelera
  router.get('/cartelera', (req, res) => {
    const enCartelera = peliculas.filter(p => p.estado === 'cartelera');
    res.json(enCartelera);
  });

  // GET /api/peliculas/proximamente -> películas estado proximamente
  router.get('/proximamente', (req, res) => {
    const proximamente = peliculas.filter(p => p.estado === 'proximamente');
    res.json(proximamente);
  });

  // GET /api/salas/:id
  router.get('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const sala = salas.find(s => s.id === id);
    if (!sala) return res.status(404).json({ mensaje: 'Sala no encontrada' });
    res.json(sala);
  });

  // GET /api/funciones/:id/ocupados
  router.get('/:id/ocupados', (req, res) => {
    const id = parseInt(req.params.id);
    const funcion = funcionesOcupadas.find(f => f.funcion_id === id);
    res.json(funcion ? funcion.asientos_ocupados : []);
  });

  
  //******************************************************************************************************************************
  //******************************************************************************************************************************  
  // POST /api/peliculas -> crear una nueva película (opcional)
  router.post('/', (req, res) => {
    const { titulo, clasificacion, duracion, genero, imagen, descripcion, fecha_estreno, distribuidor, actores, director, link_trailer, cine, ubicacion, funciones } = req.body;
    if (!titulo) {
      return res.status(400).json({ mensaje: 'El campo "titulo" es obligatorio' });
    }
    const nuevoId = peliculas.length > 0 ? Math.max(...peliculas.map(p => p.id)) + 1 : 1;
    const nuevaPelicula = {
      id: nuevoId,
      titulo,
      clasificacion: clasificacion || 'ATP',
      duracion: duracion || 'Desconocida',
      genero: Array.isArray(genero) ? genero : [],
      imagen: imagen || '',
      descripcion: descripcion || '',
      fecha_estreno: fecha_estreno || '',
      distribuidor: distribuidor || '',
      actores: Array.isArray(actores) ? actores : [],
      director: Array.isArray(director) ? director : [],
      link_trailer: link_trailer || '',
      cine: cine || '',
      ubicacion: ubicacion || '',
      funciones: Array.isArray(funciones) ? funciones : []
    };
    peliculas.push(nuevaPelicula);
    res.status(201).json(nuevaPelicula);
  });

  // PUT /api/peliculas/:id -> actualizar una película
  router.put('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = peliculas.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ mensaje: 'Película no encontrada' });
    }
    const { titulo, clasificacion, duracion, genero, imagen, descripcion, fecha_estreno, distribuidor, actores, director, link_trailer, cine, ubicacion, funciones } = req.body;
    peliculas[index] = {
      ...peliculas[index],
      titulo: titulo ?? peliculas[index].titulo,
      clasificacion: clasificacion ?? peliculas[index].clasificacion,
      duracion: duracion ?? peliculas[index].duracion,
      genero: Array.isArray(genero) ? genero : peliculas[index].genero,
      imagen: imagen ?? peliculas[index].imagen,
      descripcion: descripcion ?? peliculas[index].descripcion,
      fecha_estreno: fecha_estreno ?? peliculas[index].fecha_estreno,
      distribuidor: distribuidor ?? peliculas[index].distribuidor,
      actores: Array.isArray(actores) ? actores : peliculas[index].actores,
      director: Array.isArray(director) ? director : peliculas[index].director,
      link_trailer: link_trailer ?? peliculas[index].link_trailer,
      cine: cine ?? peliculas[index].cine,
      ubicacion: ubicacion ?? peliculas[index].ubicacion,
      funciones: Array.isArray(funciones) ? funciones : peliculas[index].funciones
    };
    res.json(peliculas[index]);
  });

  // DELETE /api/peliculas/:id -> eliminar una película
  router.delete('/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = peliculas.findIndex(p => p.id === id);
    if (index === -1) {
      return res.status(404).json({ mensaje: 'Película no encontrada' });
    }
    const [eliminada] = peliculas.splice(index, 1);
    res.json({ mensaje: 'Película eliminada', pelicula: eliminada });
  });

  // BONUS: GET /api/peliculas/:id/horarios -> obtener todos los horarios de una película
  router.get('/:id/horarios', (req, res) => {
    const id = parseInt(req.params.id);
    const pelicula = peliculas.find(p => p.id === id);
    if (!pelicula) {
      return res.status(404).json({ mensaje: 'Película no encontrada' });
    }
    const horarios = pelicula.funciones || [];
    res.json(horarios);
  });

  return router;
};