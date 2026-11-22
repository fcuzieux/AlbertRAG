# Docker - Déploiement Albert RAG Web

Ce guide vous explique comment déployer l'application Albert RAG Web dans un conteneur Docker.

## Prérequis

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installé
- Git (optionnel, si vous clonez le dépôt)

## Installation et déploiement

### Méthode 1: Construction et exécution directe

1. **Placez-vous dans le dossier du projet**
   ```bash
   cd /chemin/vers/AlbertRAG
   ```

2. **Construisez l'image Docker**
   ```bash
   docker build -t albert-rag-web .
   ```

3. **Lancez le conteneur**
   ```bash
   docker run -d -p 8080:80 --name albert-rag-web albert-rag-web
   ```

4. **Accédez à l'application**
   Ouvrez votre navigateur et allez sur :
   ```
   http://localhost:8080
   ```

### Méthode 2: Utilisation de docker-compose (recommandé)

1. **Placez-vous dans le dossier du projet**
   ```bash
   cd /chemin/vers/AlbertRAG
   ```

2. **Lancez les services avec docker-compose**
   ```bash
   docker-compose up -d
   ```

3. **Accédez à l'application**
   Ouvrez votre navigateur et allez sur :
   ```
   http://localhost:8080
   ```

### Méthode 3: Déploiement avec configuration personnalisée

Si vous avez besoin de configurer l'URL de base de votre API Albert RAG :

1. **Lancez le conteneur avec une variable d'environnement**
   ```bash
   docker run -d -p 8080:80 \
     -e REACT_APP_API_BASE_URL=https://votre-albert-api.com \
     --name albert-rag-web albert-rag-web
   ```

2. **Ou modifiez le docker-compose.yml**
   ```yaml
   services:
     albert-rag-web:
       build: .
       container_name: albert-rag-web
       ports:
         - "8080:80"
       environment:
         - REACT_APP_API_BASE_URL=https://votre-albert-api.com
   ```

## Commandes utiles

### Voir les logs
```bash
docker logs albert-rag-web
# ou avec docker-compose
docker-compose logs -f
```

### Arrêter le conteneur
```bash
docker stop albert-rag-web
# ou avec docker-compose
docker-compose down
```

### Redémarrer le conteneur
```bash
docker restart albert-rag-web
# ou avec docker-compose
docker-compose restart
```

### Mettre à jour l'application

1. Arrêtez le conteneur existant
   ```bash
   docker-compose down
   ```

2. Reconstruisez l'image (après avoir tiré les dernières modifications)
   ```bash
   docker-compose build --no-cache
   ```

3. Redémarrez les services
   ```bash
   docker-compose up -d
   ```

## Configuration de l'application

### Configuration de l'URL de l'API

L'application nécessite une URL de base pour appeler les webhooks n8n. Vous pouvez la configurer de deux manières :

#### Via l'interface utilisateur
1. Accédez à l'application dans votre navigateur
2. Cliquez sur l'icône d'engrenage (⚙️) en haut à droite
3. Dans "URL de base", entrez l'URL de votre instance n8n (ex: `http://votre-n8n:5678`)
4. Sauvegardez

#### Via Docker (recommandé pour la production)

Modifiez le `docker-compose.yml` pour ajouter l'URL de base :

```yaml
services:
  albert-rag-web:
    build: .
    container_name: albert-rag-web
    ports:
      - "8080:80"
    environment:
      - REACT_APP_API_BASE_URL=http://votre-n8n:5678
```

**Important** : Si votre API n8n est sur le même serveur Docker, utilisez le nom du service Docker comme hôte (ex: `http://n8n:5678`) et assurez-vous que les conteneurs sont sur le même réseau Docker.

### Exemple de docker-compose avec n8n

```yaml
version: '3.8'

services:
  albert-rag-web:
    build: .
    container_name: albert-rag-web
    ports:
      - "8080:80"
    environment:
      - REACT_APP_API_BASE_URL=http://n8n:5678
    depends_on:
      - n8n
    networks:
      - albert-network

  n8n:
    image: n8nio/n8n
    container_name: n8n
    ports:
      - "5678:5678"
    environment:
      - N8N_BASIC_AUTH_ACTIVE=true
      - N8N_BASIC_AUTH_USER=admin
      - N8N_BASIC_AUTH_PASSWORD=yourpassword
    volumes:
      - n8n_data:/home/node/.n8n
    networks:
      - albert-network

networks:
  albert-network:
    driver: bridge

volumes:
  n8n_data:
```

## Déploiement sur un serveur

### Avec Docker

1. Copiez le projet sur votre serveur
   ```bash
   scp -r /chemin/local/AlbertRAG user@serveur:/chemin/serveur/
   ```

2. Connectez-vous au serveur
   ```bash
   ssh user@serveur
   ```

3. Lancez l'application
   ```bash
   cd /chemin/serveur/AlbertRAG
   docker-compose up -d
   ```

4. Configurez un reverse proxy (optionnel)

Si vous utilisez Nginx comme reverse proxy :

```nginx
server {
    listen 80;
    server_name votre-domaine.com;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Avec HTTPS

Pour sécuriser votre application avec HTTPS :

1. Obtenez un certificat SSL (via Let's Encrypt avec Certbot)
2. Modifiez votre configuration Nginx :

```nginx
server {
    listen 80;
    server_name votre-domaine.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name votre-domaine.com;

    ssl_certificate /etc/letsencrypt/live/votre-domaine.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/votre-domaine.com/privkey.pem;

    location / {
        proxy_pass http://localhost:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

## Résolution des problèmes

### Le conteneur ne démarre pas
- Vérifiez les logs : `docker logs albert-rag-web`
- Assurez-vous que le port 8080 est libre : `netstat -tuln | grep 8080`

### L'application affiche une page blanche
- Vérifiez que la build a réussi : `docker build -t albert-rag-web .`
- Assurez-vous que le dossier `dist` existe

### Les appels API échouent
- Vérifiez que l'URL de base est correctement configurée
- Si vous utilisez Docker, assurez-vous que les conteneurs peuvent communiquer entre eux (même réseau)

### Problème de CORS
Si vous voyez des erreurs CORS dans la console du navigateur :
- Assurez-vous que votre instance n8n a les bons headers CORS configurés
- Dans n8n, allez dans Settings > CORS et ajoutez votre domaine

## Architecture

```
+-------------------+     +-------------------+
|   Navigateur      | --> |   Docker/Nginx    |
+-------------------+     +--------+----------+
                                  |
                                  v
+-------------------+     +--------+----------+     +-------------------+
|   Utilisateur     | <-- |   Albert RAG Web | <-- |   n8n (API)      |
+-------------------+     +-------------------+     +-------------------+
```

## Fichiers Docker

- **Dockerfile** : Définit comment construire l'image Docker
- **docker-compose.yml** : Définit comment lancer les services
- **nginx.conf** : Configuration du serveur Nginx
- **.dockerignore** : Liste des fichiers à exclure du build Docker

## Bonnes pratiques

1. **Ne pas exposer le port 5678 de n8n en production** - Utilisez une authentification forte
2. **Utilisez HTTPS** pour sécuriser les communications
3. **Sauvegardez vos données** - Les volumes Docker peuvent être sauvés avec `docker commit` ou en montant des volumes
4. **Mettez à jour régulièrement** - Les images Docker et les dépendances doivent être mises à jour

## Liens utiles

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Nginx Documentation](https://nginx.org/en/docs/)
