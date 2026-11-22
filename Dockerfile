# Dockerfile pour l'application Albert RAG Web
# Utilise un build multi-stage pour réduire la taille de l'image finale

# Stage 1: Build de l'application
FROM node:20-alpine AS builder

# Définir le répertoire de travail
WORKDIR /app

# Copier les fichiers de configuration
COPY package*.json ./
COPY tsconfig.json ./
COPY tsconfig.node.json ./
COPY vite.config.ts ./

# Installer les dépendances
RUN npm ci

# Copier les fichiers source
COPY src ./src/
COPY public ./public/
COPY index.html ./

# Builder l'application
RUN npm run build

# Stage 2: Serveur de production avec Nginx
FROM nginx:alpine

# Copier la configuration Nginx personnalisée
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copier les fichiers build depuis le stage builder
COPY --from=builder /app/dist /usr/share/nginx/html

# Copier l'index.html à la racine (pour les routes SPAs)
COPY --from=builder /app/index.html /usr/share/nginx/html/index.html

# Exposer le port 80
EXPOSE 80

# Lancer Nginx
CMD ["nginx", "-g", "daemon off;"]
