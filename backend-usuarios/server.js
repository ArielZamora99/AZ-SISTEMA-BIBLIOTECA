
/*
=============================================================
 PROYECTO: AZ SISTEMA DE BIBLIOTECA
 MICROSERVICIO: USUARIOS
 AUTOR: ARIEL ZAMORA
=============================================================
*/

const express = require('express');
const cors = require('cors');
require('dotenv').config();

require('./config/database');

const usuarioRoutes = require('./routes/AZ-usuario.routes');

const app = express();

app.use(cors());
app.use(express.json());

// Ruta principal
app.get('/', (req, res) => {
    res.json({
        mensaje: 'Microservicio de Usuarios funcionando correctamente'
    });
});

// Rutas de usuarios
app.use('/api/usuarios', usuarioRoutes);

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
    console.log(`Microservicio de Usuarios ejecutándose en el puerto ${PORT}`);
    console.log(`🚀 Servidor ejecutándose en puerto ${PORT}`);
});

