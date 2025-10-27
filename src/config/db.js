// src/config/db.js

const mongoose = require('mongoose');

// Función para establecer la conexión
const connectDB = async () => {
    // La URI de conexión se toma del archivo .env a través del process.env
    const mongoURI = process.env.MONGO_URI;

    try {
        await mongoose.connect(mongoURI);
        console.log('✅ MongoDB connected successfully via Mongoose.');
    } catch (error) {
        console.error('❌ MongoDB connection failed:', error.message);
        // Salir del proceso con fallo
        process.exit(1);
    }
};

module.exports = connectDB;