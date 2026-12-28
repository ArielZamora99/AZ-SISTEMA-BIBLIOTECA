const express = require('express');
const router = express.Router();

const {
    listarPrestamos,
    obtenerPrestamoPorId,
    obtenerPrestamosPorUsuario,
    crearPrestamo,
    aprobarPrestamo,
    rechazarPrestamo,
    actualizarEstado,
    devolverPrestamo
} = require('../controllers/AZ-prestamo.controller');

router.get('/', listarPrestamos);
router.get('/usuario/:id_usuario', obtenerPrestamosPorUsuario);
router.get('/:id', obtenerPrestamoPorId);

router.post('/', crearPrestamo);

router.put('/:id/aprobar', aprobarPrestamo);
router.put('/:id/rechazar', rechazarPrestamo);
router.put('/:id/estado', actualizarEstado);
router.put('/:id/devolucion', devolverPrestamo);

module.exports = router;