// src/controllers/pokemon.controller.js

const Pokemon = require('../models/pokemon.model');

// ==========================================================
// 1. CREATE (POST) - SOPORTA UNO O MÚLTIPLES OBJETOS
// ==========================================================
exports.createPokemon = async (req, res) => {
    try {
        let incomingData = req.body;

        // 1. Determinar si es un objeto único o un array de objetos
        const isArray = Array.isArray(incomingData);

        // Si es un objeto único, lo envolvemos en un array para usar el mismo método
        if (!isArray) {
            incomingData = [incomingData];
        }

        // 2. Normalizar los datos: Convertir nombres a minúsculas y quitar espacios
        const normalizedData = incomingData.map(data => {
            if (data.name) {
                data.name = data.name.toLowerCase().trim();
            }
            return data;
        });

        // 3. Crear y guardar los documentos usando insertMany()
        // Mongoose ejecutará las validaciones definidas en el Schema para cada elemento.
        const createdPokemons = await Pokemon.insertMany(normalizedData, { 
            ordered: false // Permite que se sigan insertando documentos incluso si uno falla (ej. duplicado)
        });

        if (createdPokemons.length === 0) {
            // Si el array está vacío, significa que todos fallaron.
            // Esto solo debería ocurrir si no fue atrapado por MongoBulkWriteError
            return res.status(409).json({
                error: 'Conflict / No Change',
                message: 'No se pudo crear ningún Pokémon. Todos los registros ya existen (duplicados) o fallaron la validación.'
            });
        }

        // 4. Devolver la respuesta de éxito (201 Created)
        res.status(201).json({ 
            message: `Creado(s) ${createdPokemons.length} Pokémon exitosamente.`,
            count: createdPokemons.length,
            data: createdPokemons 
        });

    } catch (error) {
        // Manejo de Errores:
        
        // Error de Mongoose BulkWriteError (ocurre con insertMany y ordered: false)
        if (error.name === 'MongoBulkWriteError') {
            const insertedCount = error.result.insertedCount;
            const failedCount = error.writeErrors.length;

            return res.status(207).json({ // 207 Multi-Status para indicar éxitos y fallos parciales
                error: 'Creación masiva con errores parciales',
                message: `Se insertaron ${insertedCount} Pokémon, pero fallaron ${failedCount} debido a errores de validación o duplicidad.`,
                details: error.writeErrors.map(e => ({
                    index: e.index,
                    code: e.code,
                    message: e.errmsg || 'Error de validación o unicidad.'
                }))
            });
        }
        
        // Reutilizar el manejo de errores de Validación y Unicidad para un solo objeto
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ 
                error: 'Error de validación',
                details: errors 
            });
        }
        if (error.code && error.code === 11000) {
             const field = Object.keys(error.keyValue);
             return res.status(409).json({
                 error: 'Recurso duplicado',
                 message: `El campo ${field[0]} con valor '${error.keyValue[field[0]]}' ya existe.`
             });
         }

        // Otros Errores (500 Internal Server Error)
        console.error("Error en la creación de Pokémon:", error);
        res.status(500).json({ 
            error: 'Internal Server Error',
            message: 'Ocurrió un error inesperado al procesar la solicitud.' 
        });
    }
};

// ==========================================================
// 2. READ ALL (GET) - CON FILTRADO POR TIPO
// ==========================================================
exports.getAllPokemon = async (req, res) => {
    try {
        // 1. Extraer el parámetro de consulta 'type' (ej. ?type=Fire)
        const { type } = req.query;

        // 2. Construir el objeto de filtro para Mongoose
        const filter = {};
        let appliedType = null;

        if (type) {
            let queryType = String(type).trim();
            
            if (queryType.length > 0) {
                 // Normalizamos el tipo para la búsqueda: Capitalizar la primera letra.
                 // Esto ayuda si el usuario busca 'fire' en lugar de 'Fire'.
                queryType = queryType.charAt(0).toUpperCase() + queryType.slice(1).toLowerCase();
                
                // Mongoose buscará documentos donde el array 'types' contenga este String.
                filter.types = queryType;
                appliedType = queryType;
            }
        }

        // 3. Aplicar el filtro en Mongoose. Si 'filter' es {}, traerá todos.
        const pokemonList = await Pokemon.find(filter); 

        // 4. Manejo de resultados

        if (pokemonList.length === 0) {
            // Mensaje específico si no se encuentra el tipo buscado.
            if (appliedType) {
                 return res.status(404).json({
                    message: `No se encontraron Pokémon del tipo '${appliedType}'.`,
                });
            } else {
                 return res.status(404).json({
                    message: 'No se encontraron Pokémon en la base de datos.',
                });
            }
        }

        // 200 OK con el listado
        res.status(200).json({
            message: appliedType ? `Listado de Pokémon filtrado por tipo ${appliedType}.` : 'Listado de Pokémon obtenido exitosamente.',
            filter: appliedType ? { type: appliedType } : null,
            count: pokemonList.length,
            data: pokemonList
        });

    } catch (error) {
        console.error("Error al obtener todos los Pokémon:", error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Ocurrió un error al obtener los datos.'
        });
    }
};

// ==========================================================
// 3. READ SINGLE (GET por ID)
// ==========================================================
exports.getPokemonById = async (req, res) => {
    try {
        // Extrae el ID del documento de los parámetros de la ruta (req.params)
        const { id } = req.params;

        // .findById(id) busca por el campo _id de MongoDB
        const pokemon = await Pokemon.findById(id);

        // Si no encuentra el documento
        if (!pokemon) {
            return res.status(404).json({
                error: 'Not Found',
                message: `Pokémon con ID ${id} no encontrado.`
            });
        }

        // 200 OK con el documento encontrado
        res.status(200).json({
            message: 'Pokémon encontrado exitosamente.',
            data: pokemon
        });

    } catch (error) {
        // Manejo de error si el formato del ID no es válido (ej. ID muy corto o incorrecto)
        if (error.name === 'CastError') {
            return res.status(400).json({
                error: 'Invalid ID Format',
                message: `El ID proporcionado (${req.params.id}) no tiene un formato válido de MongoDB.`
            });
        }

        console.error("Error al obtener Pokémon por ID:", error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Ocurrió un error al procesar la solicitud.'
        });
    }
};

// ==========================================================
// 4. UPDATE (PUT/PATCH)
// ==========================================================
exports.updatePokemon = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;

        // Si se intenta actualizar el nombre, hay que normalizarlo
        if (updateData.name) {
            updateData.name = updateData.name.toLowerCase().trim();
        }

        // .findByIdAndUpdate(ID, data, options)
        // new: true devuelve el documento actualizado.
        // runValidators: true ejecuta las validaciones del Schema en los campos actualizados.
        const updatedPokemon = await Pokemon.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        );

        if (!updatedPokemon) {
            return res.status(404).json({
                error: 'Not Found',
                message: `Pokémon con ID ${id} no encontrado para actualizar.`
            });
        }

        // 200 OK con el documento actualizado
        res.status(200).json({
            message: 'Pokémon actualizado exitosamente.',
            data: updatedPokemon
        });

    } catch (error) {
        // Reutilizar el manejo de errores del CREATE (Validación, Duplicidad, CastError)
        if (error.name === 'ValidationError') {
            const errors = Object.values(error.errors).map(err => err.message);
            return res.status(400).json({ 
                error: 'Error de validación',
                details: errors 
            });
        }
        if (error.code && error.code === 11000) {
            const field = Object.keys(error.keyValue);
            return res.status(409).json({
                error: 'Recurso duplicado',
                message: `El campo ${field[0]} con valor '${error.keyValue[field[0]]}' ya está en uso por otro Pokémon.`
            });
        }
        if (error.name === 'CastError') {
            return res.status(400).json({
                error: 'Invalid ID Format',
                message: `El ID proporcionado (${req.params.id}) no tiene un formato válido de MongoDB.`
            });
        }

        console.error("Error al actualizar Pokémon:", error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Ocurrió un error inesperado al actualizar el Pokémon.'
        });
    }
};


// ==========================================================
// 5. DELETE (DELETE)
// ==========================================================
exports.deletePokemon = async (req, res) => {
    try {
        const { id } = req.params;

        // .findByIdAndDelete(id) elimina el documento y lo devuelve
        const deletedPokemon = await Pokemon.findByIdAndDelete(id);

        if (!deletedPokemon) {
            return res.status(404).json({
                error: 'Not Found',
                message: `Pokémon con ID ${id} no encontrado para eliminar.`
            });
        }

        // 200 OK con mensaje de éxito (no devolvemos el cuerpo, solo confirmación)
        res.status(200).json({
            message: `Pokémon con ID ${id} eliminado exitosamente.`,
            data: deletedPokemon // Opcionalmente, devolver el documento eliminado
        });

    } catch (error) {
        if (error.name === 'CastError') {
            return res.status(400).json({
                error: 'Invalid ID Format',
                message: `El ID proporcionado (${req.params.id}) no tiene un formato válido de MongoDB.`
            });
        }

        console.error("Error al eliminar Pokémon:", error);
        res.status(500).json({
            error: 'Internal Server Error',
            message: 'Ocurrió un error inesperado al eliminar el Pokémon.'
        });
    }
};