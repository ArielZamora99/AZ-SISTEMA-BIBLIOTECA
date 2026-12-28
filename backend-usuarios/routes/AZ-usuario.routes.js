
const express = require('express');
const router = express.Router();

const {
    listarUsuarios,
    listarUsuariosActivos,
    obtenerUsuarioPorId,
    crearUsuario,
    iniciarSesion,
    actualizarUsuario,
    desactivarUsuario,
    activarUsuario
} = require('../controllers/AZ-usuario.controller');

// GET: listar todos los usuarios
router.get('/', listarUsuarios);

router.get('/activos', listarUsuariosActivos);

// POST: iniciar sesión
router.post('/login', iniciarSesion);

// POST: registrar usuario
router.post('/', crearUsuario);

// PUT: actualizar usuario
router.put('/:id', actualizarUsuario);

// PUT: activar usuario
router.put('/:id/activar', activarUsuario);

// PUT: desactivar usuario
router.put('/:id/desactivar', desactivarUsuario);

// GET: consultar usuario por ID
router.get('/:id', obtenerUsuarioPorId);

// DELETE: desactivar usuario (compatibilidad con la ruta anterior)
router.delete('/:id', desactivarUsuario);

module.exports = router;
