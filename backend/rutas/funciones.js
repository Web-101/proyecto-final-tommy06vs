// rutas/funciones.js
const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const ocupadosPath = path.join(__dirname, '../datos/funciones_ocupadas.json');
let funcionesOcupadas = [];
try {
  funcionesOcupadas = JSON.parse(fs.readFileSync(ocupadosPath, 'utf-8'));
} catch (e) {
  funcionesOcupadas = [];
}

// GET /api/funciones/:id/ocupados
router.get('/:id/ocupados', (req, res) => {
  const id = parseInt(req.params.id);
  const funcion = funcionesOcupadas.find(f => f.funcion_id === id);
  res.json(funcion ? funcion.asientos_ocupados : []);
});

module.exports = router;