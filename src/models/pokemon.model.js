// src/models/pokemon.model.js
const mongoose = require('mongoose');

/**
 * Define el Schema para la entidad Pokémon.
 * Esto es el corazón de nuestro Mongoose Model y el "M" en MVC.
 * Define la estructura, tipos de datos, validaciones y restricciones (como 'unique').
 */
const PokemonSchema = new mongoose.Schema({
    // El número de la Pokédex. Debe ser único y obligatorio.
    pokedexId: {
        type: Number,
        required: [true, 'El ID de la Pokédex es obligatorio.'],
        unique: true, // ¡Restricción clave! No puede haber dos Pokémon con el mismo ID.
        min: [1, 'El ID debe ser 1 o mayor.']
    },
    
    // Nombre del Pokémon. También único y obligatorio.
    name: {
        type: String,
        required: [true, 'El nombre es obligatorio.'],
        unique: true, // ¡Restricción clave! No puede haber dos Pokémon con el mismo nombre.
        trim: true, // Elimina espacios en blanco innecesarios
        lowercase: true, // Almacenamos el nombre en minúsculas para búsquedas consistentes
        minLength: [3, 'El nombre debe tener al menos 3 caracteres.']
    },
    
    // La generación a la que pertenece (ej. 1, 2, 8).
    generation: {
        type: Number,
        required: [true, 'La generación es obligatoria.'],
        min: [1, 'La generación debe ser 1 o mayor.'],
        max: [9, 'La generación no debe exceder 9.'] // (Hasta la última conocida)
    },

    // Tipos del Pokémon (ej. ['Grass', 'Poison']). Puede tener uno o dos.
    types: {
        type: [String], // Array de Strings
        required: [true, 'Se requiere al menos un tipo de Pokémon.'],
        // Mongoose usa un validador para comprobar si el array no está vacío
        validate: {
            validator: function(v) {
                return v && v.length > 0;
            },
            message: 'Un Pokémon debe tener al menos un tipo.'
        }
    },
    
    // Indica si el Pokémon es legendario.
    isLegendary: {
        type: Boolean,
        default: false
    },
    
    // Stats básicos (ejemplo para mostrar un objeto anidado)
    baseStats: {
        hp: { type: Number, required: true, min: 1 },
        attack: { type: Number, required: true, min: 1 },
        defense: { type: Number, required: true, min: 1 },
        sp_attack: { type: Number, required: true, min: 1 },
        sp_defense: { type: Number, required: true, min: 1 },
        speed: { type: Number, required: true, min: 1 },
    }
}, {
    // Opciones del Schema: añade automáticamente campos `createdAt` y `updatedAt`
    timestamps: true 
});

// Crea y exporta el Modelo Mongoose.
// 'Pokemon' será el nombre de la colección en la base de datos (se pluraliza a 'pokemons').
const Pokemon = mongoose.model('Pokemon', PokemonSchema);

module.exports = Pokemon;