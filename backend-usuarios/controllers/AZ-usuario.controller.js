
const bcrypt = require('bcryptjs');
const Usuario = require('../models/AZ-usuario.model');

// Listar usuarios
const listarUsuarios = async (req, res) => {
    try {
        const usuarios = await Usuario.listarUsuarios();
        res.json(usuarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al listar usuarios'
        });
    }
};

// Obtener usuario por ID
const obtenerUsuarioPorId = async (req, res) => {
    try {
        const usuario = await Usuario.obtenerUsuarioPorId(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json(usuario);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al consultar usuario'
        });
    }
};

// Registrar usuario
const crearUsuario = async (req, res) => {
    try {
        const {
            nombres,
            apellidos,
            cedula,
            correo,
            telefono,
            password
        } = req.body;

        if (!nombres || !apellidos || !cedula || !correo || !password) {
            return res.status(400).json({
                mensaje: 'Complete todos los campos obligatorios'
            });
        }

        const password_hash = await bcrypt.hash(password, 10);

        const nuevoUsuario = await Usuario.crearUsuario({
            nombres,
            apellidos,
            cedula,
            correo,
            telefono,
            password_hash
        });

        res.status(201).json({
            mensaje: 'Usuario registrado correctamente',
            usuario: nuevoUsuario
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'La cédula o el correo ya están registrados'
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar usuario'
        });
    }
};

// Iniciar sesión
const iniciarSesion = async (req, res) => {
    try {
        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                mensaje: 'Ingrese correo y contraseña'
            });
        }

        const usuario = await Usuario.obtenerUsuarioPorCorreo(correo);

        if (!usuario) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        const passwordValida = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: 'Correo o contraseña incorrectos'
            });
        }

        res.json({
            mensaje: 'Inicio de sesión exitoso',
            usuario: {
                id_usuario: usuario.id_usuario,
                nombres: usuario.nombres,
                apellidos: usuario.apellidos,
                correo: usuario.correo,
                id_rol: usuario.id_rol,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al iniciar sesión'
        });
    }
};

// Actualizar usuario
const actualizarUsuario = async (req, res) => {
    try {
        const {
            nombres,
            apellidos,
            cedula,
            correo,
            telefono,
            password
        } = req.body;

        if (!nombres || !apellidos || !cedula || !correo) {
            return res.status(400).json({
                mensaje: 'Complete los campos obligatorios'
            });
        }

        const password_hash = password
            ? await bcrypt.hash(password, 10)
            : null;

        const usuarioActualizado = await Usuario.actualizarUsuario(
            req.params.id,
            {
                nombres,
                apellidos,
                cedula,
                correo,
                telefono,
                password_hash
            }
        );

        if (!usuarioActualizado) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado'
            });
        }

        res.json({
            mensaje: 'Usuario actualizado correctamente',
            usuario: usuarioActualizado
        });

    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'La cédula o el correo ya están registrados'
            });
        }

        res.status(500).json({
            mensaje: 'Error al actualizar usuario'
        });
    }
};

// Desactivar usuario
const desactivarUsuario = async (req, res) => {
    try {
        const usuario = await Usuario.desactivarUsuario(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado o ya está desactivado'
            });
        }

        res.json({
            mensaje: 'Usuario desactivado correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al desactivar usuario'
        });
    }
};

// Activar usuario
const activarUsuario = async (req, res) => {
    try {
        const usuario = await Usuario.activarUsuario(req.params.id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'Usuario no encontrado o ya está activo'
            });
        }

        res.json({
            mensaje: 'Usuario activado correctamente'
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al activar usuario'
        });
    }
};

// GET Listar únicamente usuarios activos
const listarUsuariosActivos = async (req, res) => {
    try {
        const usuarios = await Usuario.listarUsuariosActivos();

        res.json(usuarios);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al listar los usuarios activos'
        });
    }
};

module.exports = {
    listarUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    iniciarSesion,
    actualizarUsuario,
    desactivarUsuario,
    activarUsuario,
    listarUsuariosActivos
};
