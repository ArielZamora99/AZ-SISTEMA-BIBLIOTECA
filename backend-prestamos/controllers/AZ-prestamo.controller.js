const Prestamo = require('../models/AZ-prestamo.model');

const USUARIOS_API = process.env.USUARIOS_API || 'http://localhost:3001';
const LIBROS_API = process.env.LIBROS_API || 'http://localhost:3002';

const consultarUsuario = async (idUsuario) => {
    if (!idUsuario) {
        return null;
    }

    const respuesta = await fetch(
        `${USUARIOS_API}/api/usuarios/${idUsuario}`
    );

    if (respuesta.status === 404) {
        return null;
    }

    if (!respuesta.ok) {
        throw new Error('No fue posible consultar el usuario');
    }

    return respuesta.json();
};

const consultarLibros = async () => {
    try {
        const respuesta = await fetch(`${LIBROS_API}/api/libros`);

        if (!respuesta.ok) {
            return [];
        }

        return respuesta.json();
    } catch (error) {
        console.error('No se pudo consultar el catálogo:', error);
        return [];
    }
};

// Agrega nombre del cliente, título y eventos a cada préstamo.
const agregarDetalles = async (prestamos) => {
    const libros = await consultarLibros();
    const librosPorId = new Map(
        libros.map((libro) => [String(libro.id_libro), libro])
    );

    const prestamosConHistorial = await Promise.all(
        prestamos.map(async (prestamo) => {
            const eventos = await Prestamo.listarHistorialPorPrestamo(
                prestamo.id_prestamo
            );

            return { ...prestamo, eventos };
        })
    );

    const idsUsuarios = new Set();

    for (const prestamo of prestamosConHistorial) {
        idsUsuarios.add(String(prestamo.id_usuario));

        for (const evento of prestamo.eventos) {
            if (evento.id_usuario_actor) {
                idsUsuarios.add(String(evento.id_usuario_actor));
            }
        }
    }

    const usuariosPorId = new Map();

    await Promise.all(
        [...idsUsuarios].map(async (id) => {
            try {
                const usuario = await consultarUsuario(id);
                if (usuario) {
                    usuariosPorId.set(String(id), usuario);
                }
            } catch (error) {
                console.error(
                    `No se pudo consultar el usuario ${id}:`,
                    error.message
                );
            }
        })
    );

    return prestamosConHistorial.map((prestamo) => {
        const usuario = usuariosPorId.get(String(prestamo.id_usuario));
        const libro = librosPorId.get(String(prestamo.id_libro));

        const eventos = prestamo.eventos.map((evento) => {
            const actor = evento.id_usuario_actor
                ? usuariosPorId.get(String(evento.id_usuario_actor))
                : null;

            let nombreActor;

            if (actor) {
                nombreActor =
                    `${actor.nombres || ''} ${actor.apellidos || ''}`.trim();
            } else if (evento.rol_actor === 'Administrador') {
                nombreActor = 'Administrador';
            } else {
                nombreActor = `Usuario ${evento.id_usuario_actor || ''}`.trim();
            }

            return {
                ...evento,
                nombre_actor: nombreActor
            };
        });

        return {
            ...prestamo,
            nombre_solicitante: usuario
                ? `${usuario.nombres || ''} ${usuario.apellidos || ''}`.trim()
                : `Usuario ${prestamo.id_usuario}`,
            titulo_libro: libro?.titulo || `Libro ${prestamo.id_libro}`,
            eventos
        };
    });
};

const listarPrestamos = async (req, res) => {
    try {
        const prestamos = await Prestamo.listarPrestamos();
        res.json(await agregarDetalles(prestamos));
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al listar historial de préstamos'
        });
    }
};

const obtenerPrestamoPorId = async (req, res) => {
    try {
        const prestamo = await Prestamo.obtenerPrestamoPorId(req.params.id);

        if (!prestamo) {
            return res.status(404).json({
                mensaje: 'Préstamo no encontrado'
            });
        }

        const [detallado] = await agregarDetalles([prestamo]);
        res.json(detallado);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al consultar préstamo'
        });
    }
};

const obtenerPrestamosPorUsuario = async (req, res) => {
    try {
        const prestamos = await Prestamo.obtenerPrestamosPorUsuario(
            req.params.id_usuario
        );

        res.json(await agregarDetalles(prestamos));
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al consultar préstamos del usuario'
        });
    }
};

const crearPrestamo = async (req, res) => {
    try {
        const {
            id_usuario,
            id_libro,
            fecha_devolucion_prevista,
            observaciones
        } = req.body;

        if (!id_usuario || !id_libro || !fecha_devolucion_prevista) {
            return res.status(400).json({
                mensaje: 'Complete los campos obligatorios'
            });
        }

        const fecha = new Date(`${fecha_devolucion_prevista}T00:00:00`);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        if (Number.isNaN(fecha.getTime()) || fecha < hoy) {
            return res.status(400).json({
                mensaje: 'La fecha de devolución prevista no es válida'
            });
        }

        const usuario = await consultarUsuario(id_usuario);

        if (!usuario) {
            return res.status(404).json({
                mensaje: 'El usuario no existe o está inactivo'
            });
        }

        const respuestaLibro = await fetch(
            `${LIBROS_API}/api/libros/${id_libro}`
        );

        if (!respuestaLibro.ok) {
            return res.status(respuestaLibro.status === 404 ? 404 : 502).json({
                mensaje: respuestaLibro.status === 404
                    ? 'El libro no existe o está desactivado'
                    : 'No fue posible validar el libro'
            });
        }

        const libro = await respuestaLibro.json();

        if (Number(libro.cantidad_disponible) <= 0) {
            return res.status(409).json({
                mensaje: 'No hay ejemplares disponibles de este libro'
            });
        }

        const solicitud = await Prestamo.crearPrestamo({
            id_usuario,
            id_libro,
            fecha_devolucion_prevista,
            observaciones
        });

        res.status(201).json({
            mensaje: 'Solicitud enviada. Espera la aprobación del administrador.',
            prestamo: solicitud
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al registrar la solicitud'
        });
    }
};

const aprobarPrestamo = async (req, res) => {
    let reservaRealizada = false;
    let idLibro;

    try {
        const solicitud = await Prestamo.obtenerPrestamoPorId(req.params.id);

        if (!solicitud) {
            return res.status(404).json({
                mensaje: 'Solicitud no encontrada'
            });
        }

        if (solicitud.estado !== 'Pendiente') {
            return res.status(409).json({
                mensaje: 'La solicitud ya fue revisada'
            });
        }

        idLibro = solicitud.id_libro;

        const respuestaReserva = await fetch(
            `${LIBROS_API}/api/libros/${idLibro}/reservar`,
            { method: 'PUT' }
        );

        if (!respuestaReserva.ok) {
            return res.status(409).json({
                mensaje: 'No hay ejemplares disponibles para aprobar esta solicitud'
            });
        }

        reservaRealizada = true;

        const idAdmin = req.body?.id_usuario_actor || null;
        const prestamo = await Prestamo.resolverSolicitud(
            req.params.id,
            'En uso',
            idAdmin
        );

        if (!prestamo) {
            await fetch(
                `${LIBROS_API}/api/libros/${idLibro}/liberar`,
                { method: 'PUT' }
            );

            return res.status(409).json({
                mensaje: 'La solicitud ya fue revisada'
            });
        }

        res.json({
            mensaje: 'Solicitud aprobada. El préstamo está en uso.',
            prestamo
        });
    } catch (error) {
        console.error(error);

        if (reservaRealizada && idLibro) {
            try {
                await fetch(
                    `${LIBROS_API}/api/libros/${idLibro}/liberar`,
                    { method: 'PUT' }
                );
            } catch (errorCompensacion) {
                console.error(
                    'No se pudo restaurar la disponibilidad:',
                    errorCompensacion
                );
            }
        }

        res.status(500).json({
            mensaje: 'Error al aprobar la solicitud'
        });
    }
};

const rechazarPrestamo = async (req, res) => {
    try {
        const idAdmin = req.body?.id_usuario_actor || null;
        const solicitud = await Prestamo.resolverSolicitud(
            req.params.id,
            'Rechazado',
            idAdmin
        );

        if (!solicitud) {
            return res.status(409).json({
                mensaje: 'La solicitud no existe o ya fue revisada'
            });
        }

        res.json({
            mensaje: 'Solicitud rechazada',
            prestamo: solicitud
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al rechazar la solicitud'
        });
    }
};

const actualizarEstado = async (req, res) => {
    try {
        const { id_usuario, estado } = req.body;

        if (!id_usuario || estado !== 'En uso') {
            return res.status(400).json({
                mensaje: 'El estado solicitado no es válido'
            });
        }

        const existente = await Prestamo.obtenerPrestamoPorId(req.params.id);

        if (!existente) {
            return res.status(404).json({
                mensaje: 'Préstamo no encontrado'
            });
        }

        if (String(existente.id_usuario) !== String(id_usuario)) {
            return res.status(403).json({
                mensaje: 'Este préstamo no pertenece al usuario'
            });
        }

        const actualizado = await Prestamo.marcarEnUso(req.params.id);

        if (!actualizado) {
            return res.status(409).json({
                mensaje: 'El préstamo no está separado'
            });
        }

        res.json({
            mensaje: 'El préstamo quedó marcado como en uso',
            prestamo: actualizado
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al actualizar el estado del préstamo'
        });
    }
};

const devolverPrestamo = async (req, res) => {
    try {
        const { id_usuario } = req.body;

        if (!id_usuario) {
            return res.status(400).json({
                mensaje: 'Falta el identificador del usuario'
            });
        }

        const existente = await Prestamo.obtenerPrestamoPorId(req.params.id);

        if (!existente) {
            return res.status(404).json({
                mensaje: 'Préstamo no encontrado'
            });
        }

        if (String(existente.id_usuario) !== String(id_usuario)) {
            return res.status(403).json({
                mensaje: 'Este préstamo no pertenece al usuario'
            });
        }

        if (!['En uso', 'Prestado'].includes(existente.estado)) {
            return res.status(409).json({
                mensaje: 'Este préstamo no está activo'
            });
        }

        const respuestaLiberacion = await fetch(
            `${LIBROS_API}/api/libros/${existente.id_libro}/liberar`,
            { method: 'PUT' }
        );

        if (!respuestaLiberacion.ok) {
            const detalle = await respuestaLiberacion.text();
            console.error(
                'Error del microservicio de Libros:',
                respuestaLiberacion.status,
                detalle
            );

            return res.status(502).json({
                mensaje: 'No fue posible actualizar la disponibilidad del libro'
            });
        }

        const devuelto = await Prestamo.devolverPrestamo(req.params.id);

        if (!devuelto) {
            try {
                await fetch(
                    `${LIBROS_API}/api/libros/${existente.id_libro}/reservar`,
                    { method: 'PUT' }
                );
            } catch (errorCompensacion) {
                console.error(
                    'No se pudo restaurar la reserva:',
                    errorCompensacion
                );
            }

            return res.status(409).json({
                mensaje: 'No fue posible registrar la devolución'
            });
        }

        res.json({
            mensaje: 'Devolución registrada correctamente',
            prestamo: devuelto
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al registrar la devolución'
        });
    }
};

module.exports = {
    listarPrestamos,
    obtenerPrestamoPorId,
    obtenerPrestamosPorUsuario,
    crearPrestamo,
    aprobarPrestamo,
    rechazarPrestamo,
    actualizarEstado,
    devolverPrestamo
};