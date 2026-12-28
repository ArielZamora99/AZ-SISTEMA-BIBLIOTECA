
/*
=============================================================
 PROYECTO: AZ SISTEMA DE BIBLIOTECA
 MICROSERVICIO: PRESTAMOS
 AUTOR: ARIEL ZAMORA
=============================================================
*/

const express = require('express');
const cors = require('cors');
require('dotenv').config();

require('./config/database');

const prestamoRoutes = require('./routes/AZ-prestamo.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Préstamos funcionando correctamente'
    });
});

// Rutas de préstamos
app.use('/api/prestamos', prestamoRoutes);

const PORT = process.env.PORT || 3003;

app.listen(PORT, () => {
    console.log(`Microservicio de Préstamos ejecutándose en el puerto ${PORT}`);
});
