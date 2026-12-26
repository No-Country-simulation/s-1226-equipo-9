FROM node:14

# Establecemos el directorio de trabajo en /app
WORKDIR /app

# Copiamos el package.json y package-lock.json
COPY package*.json ./

# Instalamos las dependencias
RUN npm install --no-audit --no-fund

# Copiamos el resto de los archivos de la aplicación
COPY . .

# Realizamos el build de TypeScript
RUN npm run build

# Exponemos el puerto 3000
EXPOSE 3000

# Comando de arranque
CMD ["npm", "start"]
