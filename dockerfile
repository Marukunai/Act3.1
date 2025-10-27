# Usa la imagen base de Node.js
FROM node:18-alpine

# Establece el directorio de trabajo dentro del contenedor
WORKDIR /usr/src/app

# Copia los archivos de definición de dependencias
COPY package*.json ./

# Instala las dependencias (incluyendo nodemon y mongoose)
RUN npm install

# Copia el resto del código fuente al contenedor
COPY . .

# Expone el puerto que usa Express
EXPOSE 3000

# Comando para iniciar la aplicación (usamos nodemon para desarrollo)
CMD [ "npm", "run", "dev" ]