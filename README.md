# Albert RAG Web Application

Une application web pour interagir avec l'API Albert RAG via des webhooks n8n.

## Prérequis

- Node.js 18+ (pour le développement)
- Docker Desktop (pour le déploiement)

## Développement

### Installation

```bash
# Cloner le dépôt
git clone https://github.com/votre-repo/AlbertRAG.git
cd AlbertRAG

# Installer les dépendances
npm install

# Démarrer l'application en développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173` (ou le port configuré par Vite).

### Configuration

Créez un fichier `.env` à la racine du projet :

```bash
cp .env.example .env
```

Éditez le fichier `.env` avec vos paramètres :

```env
REACT_APP_API_BASE_URL=http://localhost:5678
REACT_APP_API_TIMEOUT=30000
```

## Déploiement avec Docker

Voir [DOCKER_README.md](DOCKER_README.md) pour les instructions détaillées de déploiement avec Docker.

### Déploiement rapide

```bash
# Construire l'image Docker
npm run docker:build

# Démarrer le conteneur
docker run -d -p 8080:80 --name albert-rag-web albert-rag-web
```

L'application sera accessible sur `http://localhost:8080`.

### Avec docker-compose

```bash
# Démarrer tous les services
docker-compose up -d

# Accéder à l'application
# http://localhost:8080
```

## Fonctionnalités

- **Page API RAG** : Tester les endpoints de l'API Albert via des webhooks
- **Page Collections** : Gérer les collections (création, édition, suppression)
- **Page Documents** : Visualiser et gérer les documents d'une collection
- **Page Upload** : Uploader des fichiers directement dans une collection
- **Page Ingestion** : Ingérer des documents via du texte
- **Page Chat RAG** : Chatter avec Albert RAG
- **PWA** : Application progressive (installable)

## Configuration de l'API

L'application nécessite une instance n8n configurée avec les webhooks Albert RAG.

### Webhooks requis

- `albert-rag-models-list` : Lister les modèles disponibles
- `albert-rag-collections-list` : Lister les collections
- `albert-rag-collections-create` : Créer une collection
- `albert-rag-collections-update` : Mettre à jour une collection
- `albert-rag-collections-delete` : Supprimer une collection
- `albert-rag-list` : Lister les documents
- `albert-rag-delete` : Supprimer un document
- `albert-rag-edit` : Éditer un document
- `albert-rag-chunks` : Lister les chunks d'un document
- `albert-rag-chat` : Chatter avec Albert
- `albert-rag-ingest` : Ingestion de document
- `albert-rag-search` : Recherche sémantique
- `albert-upload-file` : Upload de fichier
- `albert-user-me` : Informations utilisateur

### Configuration dans n8n

1. Créez un credential de type `HTTP Request` ou `OpenAI` avec :
   - Base URL : `https://albert.api.etalab.gouv.fr/v1`
   - API Key : votre clé Albert

2. Activez chaque webhook dans n8n

3. Assurez-vous que les CORS sont configurés pour autoriser votre domaine

## Structure du projet

```
.
├── src/
│   ├── components/      # Composants React réutilisables
│   ├── contexts/       # Contextes React (Config, Collections, User, etc.)
│   ├── hooks/          # Hooks personnalisés (useWebhook, etc.)
│   ├── pages/          # Pages de l'application
│   ├── styles/         # Styles CSS
│   ├── types/          # Définitions TypeScript
│   └── utils/          # Fonctions utilitaires
├── public/             # Fichiers statiques
├── scripts/            # Scripts utilitaires
├── Dockerfile          # Configuration Docker
├── docker-compose.yml  # Configuration docker-compose
├── nginx.conf          # Configuration Nginx
├── .dockerignore       # Fichiers à exclure du build Docker
└── README.md           # Ce fichier
```

## Scripts disponibles

### Développement

```bash
npm run dev          # Démarrer en mode développement
npm run build        # Construire pour la production
npm run build:icons # Générer les icônes PWA
npm run build:full  # Construire les icônes + l'application
npm run lint        # Exécuter ESLint
npm run preview     # Prévisualiser la build
```

### Docker

```bash
npm run docker:build    # Construire l'image Docker
npm run docker:run      # Lancer le conteneur
npm run docker:stop     # Arrêter le conteneur
npm run docker:up       # Démarrer avec docker-compose
npm run docker:down     # Arrêter avec docker-compose
npm run docker:logs     # Voir les logs
npm run docker:rebuild  # Reconstruire et redémarrer
```

## Technologies utilisées

- **Frontend** : React 18, TypeScript, Vite
- **Styling** : CSS modules, Material Icons
- **Routing** : React Router v6
- **Markdown** : react-markdown
- **Déploiement** : Docker, Nginx
- **PWA** : Service Worker, Web App Manifest

## Contribuer

1. Forker le projet
2. Créer une branche (`git checkout -b feature/ma-fonctionnalite`)
3. Commiter vos modifications (`git commit -am 'Ajout d'une fonctionnalité'`)
4. Pousser vers la branche (`git push origin feature/ma-fonctionnalite`)
5. Ouvrir une Pull Request

## Licence

Ce projet est sous licence MIT. Voir le fichier [LICENSE](LICENSE) pour plus de détails.

## Remerciements

- [Albert API](https://guides.ia.numerique.gouv.fr/albert-api) - API de référence
- [n8n](https://n8n.io/) - Workflow automation
- [Vite](https://vitejs.dev/) - Outil de build rapide
- [React](https://react.dev/) - Bibliothèque JavaScript

## Support

Pour toute question ou problème, veuillez ouvrir une issue sur GitHub.
