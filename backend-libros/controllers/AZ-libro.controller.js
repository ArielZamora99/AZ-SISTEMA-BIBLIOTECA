const Libro = require('../models/AZ-libro.model');

// Lista todos los libros, incluidos los desactivados.
const listarLibros = async (req, res) => {
    try {
        const libros = await Libro.listarLibros();
        res.json(libros);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al listar libros'
        });
    }
};

// Consulta un libro activo por ID para validar solicitudes y préstamos.
const obtenerLibroPorId = async (req, res) => {
    try {
        const libro = await Libro.obtenerLibroPorId(req.params.id);

        if (!libro) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado o desactivado'
            });
        }

        res.json(libro);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al consultar libro'
        });
    }
};

// Registra un libro nuevo.
const crearLibro = async (req, res) => {
    try {
        const {
            titulo,
            autor,
            editorial,
            anio_publicacion,
            isbn,
            categoria,
            descripcion,
            cantidad_total
        } = req.body;

        if (!titulo || !autor || cantidad_total === undefined) {
            return res.status(400).json({
                mensaje: 'Complete los campos obligatorios'
            });
        }

        const total = Number(cantidad_total);

        if (!Number.isInteger(total) || total < 1) {
            return res.status(400).json({
                mensaje: 'La cantidad total debe ser un entero mayor que cero'
            });
        }

        const nuevoLibro = await Libro.crearLibro({
            titulo: titulo.trim(),
            autor: autor.trim(),
            editorial: editorial || null,
            anio_publicacion: anio_publicacion || null,
            isbn: isbn || null,
            categoria: categoria || null,
            descripcion: descripcion || null,
            cantidad_total: total,
            cantidad_disponible: total
        });

        res.status(201).json({
            mensaje: 'Libro registrado correctamente',
            libro: nuevoLibro
        });
    } catch (error) {
        console.error(error);

        if (error.code === '23505') {
            return res.status(409).json({
                mensaje: 'El ISBN ya se encuentra registrado'
            });
        }

        res.status(500).json({
            mensaje: 'Error al registrar libro'
        });
    }
};

// Desactiva sin borrar el libro.
const desactivarLibro = async (req, res) => {
    try {
        const libro = await Libro.desactivarLibro(req.params.id);

        if (!libro) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado o ya desactivado'
            });
        }

        res.json({
            mensaje: 'Libro desactivado correctamente',
            libro
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al desactivar libro'
        });
    }
};

// Habilita un libro desactivado.
const activarLibro = async (req, res) => {
    try {
        const libro = await Libro.activarLibro(req.params.id);

        if (!libro) {
            return res.status(404).json({
                mensaje: 'Libro no encontrado o ya habilitado'
            });
        }

        res.json({
            mensaje: 'Libro habilitado correctamente',
            libro
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al habilitar libro'
        });
    }
};

// Reserva un ejemplar al aprobar la solicitud.
const reservarEjemplar = async (req, res) => {
    try {
        const libro = await Libro.reservarEjemplar(req.params.id);

        if (!libro) {
            return res.status(409).json({
                mensaje: 'Libro no disponible o sin ejemplares disponibles'
            });
        }

        res.json({
            mensaje: 'Ejemplar reservado correctamente',
            libro
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al reservar ejemplar'
        });
    }
};

// Devuelve un ejemplar al inventario.
const liberarEjemplar = async (req, res) => {
    try {
        const libro = await Libro.liberarEjemplar(req.params.id);

        if (!libro) {
            return res.status(409).json({
                mensaje: 'No se pudo liberar el ejemplar'
            });
        }

        res.json({
            mensaje: 'Ejemplar liberado correctamente',
            libro
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            mensaje: 'Error al liberar ejemplar'
        });
    }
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

