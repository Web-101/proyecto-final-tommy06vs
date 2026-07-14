// backend/rutas/ocupacion.js
const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Ruta al archivo de ocupación
const ocupadosPath = path.join(__dirname, '../datos/funciones-ocupadas.json');

// Leer archivo de ocupación
function leerOcupados() {
    try {
        const data = fs.readFileSync(ocupadosPath, 'utf-8');
        return JSON.parse(data);
    } catch (error) {
        return [];
    }
}

// Guardar en archivo de ocupación
function guardarOcupados(ocupados) {
    try {
        fs.writeFileSync(ocupadosPath, JSON.stringify(ocupados, null, 2));
        return true;
    } catch (error) {
        console.error('Error al guardar ocupación:', error);
        return false;
    }
}

// POST /api/ocupacion - Registrar asientos ocupados
router.post('/', (req, res) => {
    console.log('📥 POST /api/ocupacion recibido');
    console.log('📦 Body:', req.body);

    const { funcion_id, asientos } = req.body;

    console.log('🔍 funcion_id:', funcion_id);
    console.log('🔍 asientos:', asientos);

    // Validar datos
    if (!funcion_id || !asientos || !Array.isArray(asientos) || asientos.length === 0) {
        console.error('❌ Datos inválidos:', { funcion_id, asientos });
        return res.status(400).json({
            mensaje: 'Datos inválidos: se requiere funcion_id y asientos (array)',
            recibido: { funcion_id, asientos }
        });
    }

    // Leer ocupación actual
    let ocupados = leerOcupados();

    // Buscar si ya existe registro para esta función
    const index = ocupados.findIndex(f => f.funcion_id === funcion_id);

    if (index !== -1) {
        // Agregar nuevos asientos a los existentes
        const asientosExistentes = ocupados[index].asientos_ocupados || [];
        const nuevosAsientos = asientos.filter(a => !asientosExistentes.includes(a));

        if (nuevosAsientos.length === 0) {
            return res.status(200).json({
                mensaje: 'Los asientos ya estaban ocupados',
                ocupados: ocupados[index]
            });
        }

        ocupados[index].asientos_ocupados = [...asientosExistentes, ...nuevosAsientos];
    } else {
        // Crear nuevo registro
        ocupados.push({
            funcion_id: funcion_id,
            asientos_ocupados: asientos
        });
    }

    // Guardar en archivo
    const guardado = guardarOcupados(ocupados);

    if (guardado) {
        res.status(200).json({
            mensaje: 'Ocupación registrada correctamente',
            funcion_id,
            asientos_ocupados: ocupados.find(f => f.funcion_id === funcion_id).asientos_ocupados
        });
    } else {
        res.status(500).json({ mensaje: 'Error al guardar la ocupación' });
    }
});

// GET /api/ocupacion/:funcion_id - Obtener asientos ocupados de una función
router.get('/:funcion_id', (req, res) => {
    const funcion_id = parseInt(req.params.funcion_id);
    const ocupados = leerOcupados();

    const funcion = ocupados.find(f => f.funcion_id === funcion_id);

    if (funcion) {
        res.json({ funcion_id, asientos_ocupados: funcion.asientos_ocupados || [] });
    } else {
        res.json({ funcion_id, asientos_ocupados: [] });
    }
});

// DELETE /api/ocupacion/:funcion_id - Eliminar todos los asientos ocupados de una función (para pruebas)
router.delete('/:funcion_id', (req, res) => {
    const funcion_id = parseInt(req.params.funcion_id);
    let ocupados = leerOcupados();

    const index = ocupados.findIndex(f => f.funcion_id === funcion_id);

    if (index !== -1) {
        ocupados.splice(index, 1);
        guardarOcupados(ocupados);
        res.json({ mensaje: 'Ocupación eliminada', funcion_id });
    } else {
        res.status(404).json({ mensaje: 'Función no encontrada' });
    }
});

module.exports = router;