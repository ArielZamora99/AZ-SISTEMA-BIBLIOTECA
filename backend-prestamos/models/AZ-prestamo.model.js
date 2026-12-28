const pool = require('../config/database');

const listarPrestamos = async () => {
    const resultado = await pool.query(`
        SELECT *
        FROM prestamos
        ORDER BY id_prestamo DESC
    `);

    return resultado.rows;
};

const obtenerPrestamoPorId = async (id) => {
    const resultado = await pool.query(`
        SELECT *
        FROM prestamos
        WHERE id_prestamo = $1
    `, [id]);

    return resultado.rows[0];
};

const obtenerPrestamosPorUsuario = async (id_usuario) => {
    const resultado = await pool.query(`
        SELECT *
        FROM prestamos
        WHERE id_usuario = $1
        ORDER BY id_prestamo DESC
    `, [id_usuario]);

    return resultado.rows;
};

// Crea la solicitud y su primer evento en una transacción.
const crearPrestamo = async (prestamo) => {
    const {
        id_usuario,
        id_libro,
        fecha_devolucion_prevista,
        observaciones
    } = prestamo;

    const cliente = await pool.connect();

    try {
        await cliente.query('BEGIN');

        const resultado = await cliente.query(`
            INSERT INTO prestamos (
                id_usuario,
                id_libro,
                fecha_devolucion_prevista,
                observaciones,
                estado
            )
            VALUES ($1, $2, $3, $4, 'Pendiente')
            RETURNING *
        `, [
            id_usuario,
            id_libro,
            fecha_devolucion_prevista,
            observaciones || null
        ]);

        const nuevoPrestamo = resultado.rows[0];

        await cliente.query(`
            INSERT INTO historial_prestamos (
                id_prestamo,
                accion,
                estado,
                observacion,
                id_usuario_actor,
                rol_actor
            )
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [
            nuevoPrestamo.id_prestamo,
            'Solicitud enviada',
            'Pendiente',
            'El cliente solicitó este libro.',
            id_usuario,
            'Cliente'
        ]);

        await cliente.query('COMMIT');
        return nuevoPrestamo;
    } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
    } finally {
        cliente.release();
    }
};

// Acepta o rechaza una solicitud pendiente y guarda el evento.
const resolverSolicitud = async (id, estado, idUsuarioActor = null) => {
    const cliente = await pool.connect();

    try {
        await cliente.query('BEGIN');

        const resultado = await cliente.query(`
            UPDATE prestamos
            SET estado = $2
            WHERE id_prestamo = $1
              AND estado = 'Pendiente'
            RETURNING *
        `, [id, estado]);

        const prestamo = resultado.rows[0];

        if (!prestamo) {
            await cliente.query('ROLLBACK');
            return null;
        }

        if (estado === 'En uso') {
            await cliente.query(`
                INSERT INTO historial_prestamos (
                    id_prestamo,
                    accion,
                    estado,
                    observacion,
                    id_usuario_actor,
                    rol_actor
                )
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [
                prestamo.id_prestamo,
                'Solicitud aprobada',
                'En uso',
                'El administrador aprobó la solicitud.',
                idUsuarioActor,
                'Administrador'
            ]);

            await cliente.query(`
                INSERT INTO historial_prestamos (
                    id_prestamo,
                    accion,
                    estado,
                    observacion,
                    id_usuario_actor,
                    rol_actor
                )
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [
                prestamo.id_prestamo,
                'Préstamo en uso',
                'En uso',
                'El libro quedó a cargo del cliente.',
                prestamo.id_usuario,
                'Cliente'
            ]);
        } else if (estado === 'Rechazado') {
            await cliente.query(`
                INSERT INTO historial_prestamos (
                    id_prestamo,
                    accion,
                    estado,
                    observacion,
                    id_usuario_actor,
                    rol_actor
                )
                VALUES ($1, $2, $3, $4, $5, $6)
            `, [
                prestamo.id_prestamo,
                'Solicitud rechazada',
                'Rechazado',
                'El administrador rechazó la solicitud.',
                idUsuarioActor,
                'Administrador'
            ]);
        }

        await cliente.query('COMMIT');
        return prestamo;
    } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
    } finally {
        cliente.release();
    }
};

// Compatibilidad con solicitudes anteriores que quedaron como Separado.
const marcarEnUso = async (id) => {
    const cliente = await pool.connect();

    try {
        await cliente.query('BEGIN');

        const resultado = await cliente.query(`
            UPDATE prestamos
            SET estado = 'En uso'
            WHERE id_prestamo = $1
              AND estado = 'Separado'
            RETURNING *
        `, [id]);

        const prestamo = resultado.rows[0];

        if (!prestamo) {
            await cliente.query('ROLLBACK');
            return null;
        }

        await cliente.query(`
            INSERT INTO historial_prestamos (
                id_prestamo,
                accion,
                estado,
                observacion,
                id_usuario_actor,
                rol_actor
            )
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [
            prestamo.id_prestamo,
            'Préstamo en uso',
            'En uso',
            'El cliente marcó el libro como recibido.',
            prestamo.id_usuario,
            'Cliente'
        ]);

        await cliente.query('COMMIT');
        return prestamo;
    } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
    } finally {
        cliente.release();
    }
};

// Devuelve el libro y guarda la fecha y hora del evento.
const devolverPrestamo = async (id) => {
    const cliente = await pool.connect();

    try {
        await cliente.query('BEGIN');

        const resultado = await cliente.query(`
            UPDATE prestamos
            SET estado = 'Devuelto',
                fecha_devolucion_real = CURRENT_DATE
            WHERE id_prestamo = $1
              AND estado IN ('En uso', 'Prestado')
            RETURNING *
        `, [id]);

        const prestamo = resultado.rows[0];

        if (!prestamo) {
            await cliente.query('ROLLBACK');
            return null;
        }

        await cliente.query(`
            INSERT INTO historial_prestamos (
                id_prestamo,
                accion,
                estado,
                observacion,
                id_usuario_actor,
                rol_actor
            )
            VALUES ($1, $2, $3, $4, $5, $6)
        `, [
            prestamo.id_prestamo,
            'Libro devuelto',
            'Devuelto',
            'El cliente registró la devolución.',
            prestamo.id_usuario,
            'Cliente'
        ]);

        await cliente.query('COMMIT');
        return prestamo;
    } catch (error) {
        await cliente.query('ROLLBACK');
        throw error;
    } finally {
        cliente.release();
    }
};

const listarHistorialPorPrestamo = async (idPrestamo) => {
    const resultado = await pool.query(`
        SELECT *
        FROM historial_prestamos
        WHERE id_prestamo = $1
        ORDER BY fecha_hora ASC, id_historial ASC
    `, [idPrestamo]);

    return resultado.rows;
};

module.exports = {
    listarPrestamos,
    obtenerPrestamoPorId,
    obtenerPrestamosPorUsuario,
    crearPrestamo,
    resolverSolicitud,
    marcarEnUso,
    devolverPrestamo,
    listarHistorialPorPrestamo
};