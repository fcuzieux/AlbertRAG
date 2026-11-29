# Dockerfile pour l'application Albert RAG Web
# Utilise un build multi-stage pour réduire la taille de l'image finale

# Stage 1: Build
FROM node:20-alpine AS builder

WORKDIR /app

# Copier TOUT ce qui est nécessaire pour le build
COPY package*.json ./
COPY tsconfig.json ./
COPY tsconfig.node.json ./
COPY vite.config.ts ./
COPY src ./src/
COPY public ./public/
COPY index.html ./

RUN npm ci
RUN npm run build

# Stage 2: Nginx
FROM nginx:alpine

# Remplacer la config par défaut
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Copier TOUT le contenu de dist (y compris index.html et assets/)
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
