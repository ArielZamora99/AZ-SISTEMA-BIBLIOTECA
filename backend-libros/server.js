
/*
=============================================================
 PROYECTO: AZ SISTEMA DE BIBLIOTECA
 MICROSERVICIO: LIBROS
 AUTOR: ARIEL ZAMORA
=============================================================
*/


const express = require('express');
const cors = require('cors');
require('dotenv').config();

require('./config/database');

const libroRoutes = require('./routes/AZ-libro.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Libros funcionando correctamente'
    });
});

// Rutas de libros
app.use('/api/libros', libroRoutes);

const PORT = process.env.PORT || 3002;

app.listen(PORT, () => {
    console.log(`Microservicio de Libros ejecutándose en el puerto ${PORT}`);
    console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
});
