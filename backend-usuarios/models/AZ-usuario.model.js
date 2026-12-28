
const pool = require('../config/database');

// GET Listar todos los usuarios: activos e inactivos
const listarUsuarios = async () => {
    const consulta = `
        SELECT u.id_usuario, u.nombres, u.apellidos, u.cedula,
               u.correo, u.telefono, u.fecha_registro, u.estado,
               r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON u.id_rol = r.id_rol
        ORDER BY u.id_usuario ASC
    `;

    const resultado = await pool.query(consulta);
    return resultado.rows;
};

// GET Listar únicamente usuarios activos
const listarUsuariosActivos = async () => {
    const consulta = `
        SELECT u.id_usuario, u.nombres, u.apellidos, u.cedula,
               u.correo, u.telefono, u.fecha_registro, u.estado,
               r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON u.id_rol = r.id_rol
        WHERE u.estado = TRUE
        ORDER BY u.id_usuario ASC
    `;

    const resultado = await pool.query(consulta);
    return resultado.rows;
};

// GET Buscar usuario por ID
const obtenerUsuarioPorId = async (id) => {
    const consulta = `
        SELECT u.id_usuario, u.nombres, u.apellidos, u.cedula,
               u.correo, u.telefono, u.fecha_registro, u.estado,
               r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON u.id_rol = r.id_rol
        WHERE u.id_usuario = $1
    `;

    const resultado = await pool.query(consulta, [id]);
    return resultado.rows[0];
};

// Buscar usuario por correo para iniciar sesión
const obtenerUsuarioPorCorreo = async (correo) => {
    const consulta = `
        SELECT u.id_usuario, u.nombres, u.apellidos, u.correo,
               u.password_hash, u.estado, u.id_rol,
               r.nombre AS rol
        FROM usuarios u
        INNER JOIN roles r ON u.id_rol = r.id_rol
        WHERE u.correo = $1 AND u.estado = TRUE
    `;

    const resultado = await pool.query(consulta, [correo]);
    return resultado.rows[0];
};

// POST Registrar usuario como Cliente
const crearUsuario = async (usuario) => {
    const {
        nombres,
        apellidos,
        cedula,
        correo,
        telefono,
        password_hash
    } = usuario;

    const consulta = `
        INSERT INTO usuarios
        (nombres, apellidos, cedula, correo, telefono,
         password_hash, id_rol)
        VALUES (
            $1, $2, $3, $4, $5, $6,
            (SELECT id_rol FROM roles WHERE nombre = 'Cliente')
        )
        RETURNING id_usuario, nombres, apellidos, cedula,
                  correo, telefono, fecha_registro, estado
    `;

    const resultado = await pool.query(consulta, [
        nombres,
        apellidos,
        cedula,
        correo,
        telefono,
        password_hash
    ]);

    return resultado.rows[0];
};

// PUT Actualizar usuario
const actualizarUsuario = async (id, usuario) => {
    const {
        nombres,
        apellidos,
        cedula,
        correo,
        telefono,
        password_hash
    } = usuario;

    const consulta = `
        UPDATE usuarios
        SET nombres = $1,
            apellidos = $2,
            cedula = $3,
            correo = $4,
            telefono = $5,
            password_hash = COALESCE($6, password_hash)
        WHERE id_usuario = $7 AND estado = TRUE
        RETURNING id_usuario, nombres, apellidos, cedula,
                  correo, telefono, fecha_registro, estado
    `;

    const resultado = await pool.query(consulta, [
        nombres,
        apellidos,
        cedula,
        correo,
        telefono,
        password_hash || null,
        id
    ]);

    return resultado.rows[0];
};

// PUT Desactivar usuario
const desactivarUsuario = async (id) => {
    const consulta = `
        UPDATE usuarios
        SET estado = FALSE
        WHERE id_usuario = $1 AND estado = TRUE
        RETURNING id_usuario
    `;

    const resultado = await pool.query(consulta, [id]);
    return resultado.rows[0];
};

// PUT Activar usuario
const activarUsuario = async (id) => {
    const consulta = `
        UPDATE usuarios
        SET estado = TRUE
        WHERE id_usuario = $1 AND estado = FALSE
        RETURNING id_usuario
    `;

    const resultado = await pool.query(consulta, [id]);
    return resultado.rows[0];
};

module.exports = {
    listarUsuarios,
    listarUsuariosActivos,
    obtenerUsuarioPorId,
    obtenerUsuarioPorCorreo,
    crearUsuario,
    actualizarUsuario,
    desactivarUsuario,
    activarUsuario
};
