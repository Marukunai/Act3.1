// src/routes/pokemon.routes.js

const express = require('express');
const router = express.Router();
const pokemonController = require('../controllers/pokemon.controller');

// GET /api/pokemon      -> Obtener todos los Pokémon
router.get('/', pokemonController.getAllPokemon);

// POST /api/pokemon     -> Crear un nuevo Pokémon
router.post('/', pokemonController.createPokemon);

// GET /api/pokemon/:id  -> Obtener un Pokémon por su ID de MongoDB
router.get('/:id', pokemonController.getPokemonById);

// PUT /api/pokemon/:id  -> Actualizar un Pokémon por su ID de MongoDB
router.put('/:id', pokemonController.updatePokemon);

// DELETE /api/pokemon/:id -> Eliminar un Pokémon por su ID de MongoDB
router.delete('/:id', pokemonController.deletePokemon);

module.exports = router;