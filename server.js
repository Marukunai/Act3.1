// server.js

const express = require('express');
const dotenv = require('dotenv');
const connectDB = require('./src/config/db'); // Importa la función de conexión

// Cargar variables de entorno del archivo .env
dotenv.config();

// Inicializar Express
const app = express();
const port = process.env.PORT || 3000;

// Middleware para procesar cuerpos JSON
app.use(express.json());

// === 1. Conexión a la Base de Datos ===
// Llamada a la función de conexión a MongoDB/Mongoose
connectDB();

// === 2. Rutas (PENDIENTE DE IMPLEMENTAR) ===
// Importamos las rutas
const pokemonRoutes = require('./src/routes/pokemon.routes'); 
// Conectamos las rutas al endpoint base /api/pokemon
app.use('/api/pokemon', pokemonRoutes);


// Ruta de Bienvenida
app.get('/', (req, res) => {
    res.status(200).json({ 
        message: 'Welcome to the Pokémon Mongoose API!', 
        status: 'online',
        database: 'MongoDB'
    });
});

// Manejo de Rutas no encontradas (404)
app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint Not Found', path: req.path });
});

// Iniciar el servidor
app.listen(port, () => {
    console.log(`🚀 Express server running at http://localhost:${port}`);
});