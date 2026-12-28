const pool = require('../config/database');

// Lista libros activos y desactivados para conservarlos visibles.
const listarLibros = async () => {
    const resultado = await pool.query(`
        SELECT *
        FROM libros
        ORDER BY id_libro ASC
    `);

    return resultado.rows;
};

// Busca solo libros activos para solicitudes y aprobaciones.
const obtenerLibroPorId = async (id) => {
    const resultado = await pool.query(`
        SELECT *
        FROM libros
        WHERE id_libro = $1
          AND estado = TRUE
    `, [id]);

    return resultado.rows[0];
};

// Registra un libro nuevo.
const crearLibro = async (libro) => {
    const {
        titulo,
        autor,
        editorial,
        anio_publicacion,
        isbn,
        categoria,
        descripcion,
        cantidad_total,
        cantidad_disponible
    } = libro;

    const resultado = await pool.query(`
        INSERT INTO libros (
            titulo,
            autor,
            editorial,
            anio_publicacion,
            isbn,
            categoria,
            descripcion,
            cantidad_total,
            cantidad_disponible
        )
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
    `, [
        titulo,
        autor,
        editorial,
        anio_publicacion,
        isbn,
        categoria,
        descripcion,
        cantidad_total,
        cantidad_disponible
    ]);

    return resultado.rows[0];
};

// Desactiva el libro, pero no lo elimina.
const desactivarLibro = async (id) => {
    const resultado = await pool.query(`
        UPDATE libros
        SET estado = FALSE
        WHERE id_libro = $1
          AND estado = TRUE
        RETURNING *
    `, [id]);

    return resultado.rows[0];
};

// Habilita nuevamente un libro desactivado.
const activarLibro = async (id) => {
    const resultado = await pool.query(`
        UPDATE libros
        SET estado = TRUE
        WHERE id_libro = $1
          AND estado = FALSE
        RETURNING *
    `, [id]);

    return resultado.rows[0];
};

// Reserva un ejemplar al aprobar una solicitud.
const reservarEjemplar = async (id) => {
    const resultado = await pool.query(`
        UPDATE libros
        SET cantidad_disponible = cantidad_disponible - 1
        WHERE id_libro = $1
          AND estado = TRUE
          AND cantidad_disponible > 0
        RETURNING *
    `, [id]);

    return resultado.rows[0];
};

// Libera un ejemplar al devolverlo.
// LEAST evita que la disponibilidad supere la cantidad total.
const liberarEjemplar = async (id) => {
    const resultado = await pool.query(`
        UPDATE libros
        SET cantidad_disponible =
            LEAST(cantidad_total, cantidad_disponible + 1)
        WHERE id_libro = $1
        RETURNING *
    `, [id]);

    return resultado.rows[0];
};

module.exports = {
    listarLibros,
    obtenerLibroPorId,
    crearLibro,
    desactivarLibro,
    activarLibro,
    reservarEjemplar,
    liberarEjemplar
};