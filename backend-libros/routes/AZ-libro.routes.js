const express = require('express');
const router = express.Router();

const {
    listarLibros,
    obtenerLibroPorId,
    crearLibro,
    desactivarLibro,
    activarLibro,
    reservarEjemplar,
    liberarEjemplar
} = require('../controllers/AZ-libro.controller');

router.get('/', listarLibros);
router.get('/:id', obtenerLibroPorId);

router.post('/', crearLibro);

// Habilitar o desactivar conserva el libro en la base de datos.
router.put('/:id/activar', activarLibro);
router.delete('/:id', desactivarLibro);

// Préstamos reserva y libera ejemplares mediante estas rutas.
router.put('/:id/reservar', reservarEjemplar);
router.put('/:id/liberar', liberarEjemplar);

module.exports = router;