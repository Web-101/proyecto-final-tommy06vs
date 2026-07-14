// rutas/salas.js
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const salasPath = path.join(__dirname, '../datos/salas.json');
const salas = JSON.parse(fs.readFileSync(salasPath, 'utf-8'));

// GET /api/salas/:id
router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id);
  const sala = salas.find(s => s.id === id);
  if (!sala) {
    return res.status(404).json({ mensaje: 'Sala no encontrada' });
  }
  res.json(sala);
});

module.exports = router;