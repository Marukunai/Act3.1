# 📚 Documentación de la API REST Pokémon (Mongoose CRUD)

Esta API Node.js/Express/Mongoose proporciona una interfaz RESTful completa para gestionar una colección de Pokémon.

---

## 1. ⚙️ Requisitos del Sistema

Para ejecutar este proyecto localmente, necesitas tener instalados:

* **Node.js** (v18 o superior)
* **Docker** y **Docker Compose** (para ejecutar la base de datos MongoDB).
* **Postman** o una herramienta similar para probar los *endpoints*.

---

## 2. 🚀 Instalación y Puesta en Marcha

### A. Configuración de Variables de Entorno

Crea un archivo llamado **`.env`** en la raíz del proyecto y añade las siguientes variables:

```env
# .env
PORT=3000

# Variables de conexión a MongoDB
# Usamos el nombre del servicio Docker: 'mongo-db'
MONGO_HOST=mongo-db 
MONGO_PORT=27017
MONGO_DB_NAME=pokedexdb

MONGO_URI=mongodb://${MONGO_HOST}:${MONGO_PORT}/${MONGO_DB_NAME}
```

### B. Instalación de Dependencias

Ejecuta el siguiente comando:

```bash
npm install
```

### C. Levantar la Base de Datos

Inicia el contenedor de MongoDB instalado en nuestro entorno usando Docker Compose:

```bash
docker-compose up -d mongo-db
```

### D. Iniciar la Aplicación

Inicia el servidor de Node.js (se recomienda ``nodemon`` para desarrollo):

```bash
node server.js
# o
# nodemon server.js
```

La API estará corriendo en: ```http://localhost:3000```

---

## 3. 📂 Estructura del Proyecto

El proyecto sigue el patrón MVC (Modelo-Vista-Controlador):

```
.
├── files/
│   ├── bulkCreate.json     # Archivo ejemplo para hacer un creado masivo 
├── src/
│   ├── config/
│   │   └── db.js           # Conexión a Mongoose/MongoDB
│   ├── controllers/
│   │   └── pokemon.controller.js   # Lógica de los Endpoints (CRUD)
│   ├── models/
│   │   └── pokemon.model.js        # Definición del Schema Mongoose
│   └── routes/
│       └── pokemon.routes.js       # Definición de Rutas de Express
├── .env                    # Variables de entorno
├── server.js               # Punto de entrada
├── dockerfile              # Archivo de configuración de docker
└── package.json
```

--- 

## 4. 🔗 Endpoints del API (CRUD)

El endpoint base para todos los recursos Pokémon es ```/api/pokemon```.

### 4.1. Crear Pokémon (POST)

Permite la creación de uno o varios Pokémon.

|Propiedad|Valor|
| :--- | :--- |
|URL|/api/pokemon
|Método|POST
|Body|application/json (Objeto único o Array de objetos)|

Una vez llamamos al endpoint, podemos obtener los siguientes resultados:

|Código|Descripción|
| :--- | :--- |
|201|Created: Creación exitosa (uno o más).|
|207|Multi-Status: Éxito parcial en creación masiva (fallos por duplicidad/validación).|
|400|Bad Request: Falla de validación del Schema.|
|409|Conflict: Intento de insertar un ID o nombre duplicado.|


### 4.2. Obtener Pokémon (GET)

**A. Obtener Todos (con Filtrado por Tipo)**

|Propiedad|Valor|
| :--- | :--- |
|URL|/api/pokemon
|Método|GET

|Query Parameter|Tipo|Descripción|Ejemplo
| :--- | :--- | :--- | :--- |
|type|String|"Filtra por un tipo específico (ej. ""Fire""). Insensible a mayúsculas."|?type=Grass

|Código|Descripción|
| :--- | :--- |
|200|OK (listado)|
|404|Not Found (si la base de datos está vacía o el filtro no produce resultados)

**B. Obtener Pokémon por ID**

|Propiedad|Valor|
| :--- | :--- |
|URL|/api/pokemon/:id
|Método|GET

|Código|Descripción|
| :--- | :--- |
|200|OK (listado)|
|400|Bad Request (ID inválido)
|404|Not Found (si la base de datos está vacía o el filtro no produce resultados)

### 4.3. Actualizar Pokémon (PUT)

|Propiedad|Valor|
| :--- | :--- |
|URL|/api/pokemon/:id
|Método|PUT
|Body|application/json (Objeto completo con cambios)

Ejemplo de Request Body para actualizar ``baseStats``:

- Nota: Se deben enviar todos los campos de ``baseStats`` cuando se actualiza un sub-documento requerido.

```json
{
    "name": "Mega Venusaur",
    "isLegendary": false,
    "baseStats": {
        "hp": 80, 
        "attack": 82, 
        "defense": 83, 
        "sp_attack": 100, 
        "sp_defense": 100, 
        "speed": 80
    }
}
```

|Código|Descripción|
| :--- | :--- |
|200|OK (listado)|
|400|Bad Request (Validación/ID inválido)
|404|Not Found (si la base de datos está vacía o el filtro no produce resultados)
|409|Conflict

### 4.4. Eliminar Pokémon

|Propiedad|Valor|
| :--- | :--- |
|URL|/api/pokemon/:id
|Método|DELETE

|Código|Descripción|
| :--- | :--- |
|200|OK (listado)|
|400|Bad Request (Validación/ID inválido)
|404|Not Found (si la base de datos está vacía o el filtro no produce resultados)