# Albert RAG - Configuration PWA

Cette application est maintenant configurée comme une **Progressive Web App (PWA)**. Voici tout ce qui a été implémenté et comment l'utiliser.

## ✅ Fonctionnalités PWA implémentées

### 1. **Web App Manifest** (`public/manifest.json`)
- Nom de l'application : "Albert RAG"
- Description complète
- Configuration du thème (couleurs, affichage standalone)
- Déclaration des icônes pour tous les appareils
- Déclaration des screenshots pour les stores

### 2. **Service Worker** (`public/sw.js`)
- Cache des assets statiques pour le fonctionnement hors ligne
- Stratégie de cache : Cache First avec fallback réseau
- Gestion des mises à jour automatiques
- Exclusion des appels API (webhook) du cache

### 3. **Icône SVG** (`public/icons/icon.svg`)
- Design "AR" (Albert RAG) avec dégradé bleu
- Format SVG vectoriel pour une qualité optimale

### 4. **Métadonnées HTML** (`index.html`)
- Lien vers le manifest
- Apple Touch Icons pour iOS
- Viewport optimisé pour mobile
- Theme color et background color
- Open Graph et Twitter Card pour le partage social
- Application name et mobile web app settings

### 5. **Enregistrement du Service Worker**
- Enregistrement automatique au chargement de la page
- Compatible avec tous les navigateurs modernes

## 🚀 Installation et utilisation

### Pré-requis
- Node.js 18+ installé
- npm ou yarn

### 1. Installer les dépendances
```bash
npm install
```

### 2. Générer les icônes PNG (REQUIS)

Pour que la PWA fonctionne correctement, vous devez générer les icônes PNG à partir du SVG :

```bash
# Installer sharp (nécessaire pour la génération)
npm install sharp --save-dev

# Générer les icônes
npm run build:icons
```

**OU** utiliser un outil en ligne comme [RealFaviconGenerator](https://realfavicongenerator.net/) :
1. Téléchargez `public/icons/icon.svg`
2. Importé-le sur RealFaviconGenerator
3. Téléchargez le package généré
4. Remplacez le contenu de `public/icons/` par les fichiers générés

### 3. Build et deploy
```bash
# Build complète (icônes + application)
npm run build:full

# Ou build manuelle
npm run build:icons
npm run build
```

### 4. Tester la PWA

#### Localement avec Vite
```bash
npm run dev
```

Ouvrez Chrome et naviguez vers `http://localhost:5173`

#### En production
Déployez le contenu du dossier `dist/` sur votre serveur web.

## 📱 Fonctionnalités PWA disponibles

### Installation
- **Chrome** : Un prompt "Installer" apparaît dans la barre d'adresse
- **Firefox** : Options → Installer cette application
- **Safari** : Partager → Sur l'écran d'accueil
- **Edge** : Menu → Applications → Installer ce site

### Fonctionnement hors ligne
- Une fois installée, l'application fonctionne partiellement hors ligne
- Les assets statiques (HTML, CSS, JS) sont mis en cache
- Les appels API nécessitent une connexion internet

### Mises à jour
- Les mises à jour sont détectées automatiquement
- Le Service Worker est mis à jour en arrière-plan

## 📁 Structure des fichiers

```
albert-rag/
├── public/
│   ├── manifest.json          # Configuration PWA
│   ├── sw.js                  # Service Worker
│   ├── icons/
│   │   ├── icon.svg           # Icône SVG source
│   │   ├── icon-72x72.png     # Icône 72x72 (à générer)
│   │   ├── icon-96x96.png     # Icône 96x96 (à générer)
│   │   ├── icon-128x128.png   # Icône 128x128 (à générer)
│   │   ├── icon-144x144.png   # Icône 144x144 (à générer)
│   │   ├── icon-152x152.png   # Icône 152x152 (à générer)
│   │   ├── icon-192x192.png   # Icône 192x192 (à générer)
│   │   ├── icon-384x384.png   # Icône 384x384 (à générer)
│   │   ├── icon-512x512.png   # Icône 512x512 (à générer)
│   │   └── icon-1024x1024.png # Icône 1024x1024 (à générer)
│   └── screenshots/           # Captures d'écran (optionnel)
├── scripts/
│   └── generate-icons.js      # Script de génération des icônes
├── ICONS_README.md            # Documentation pour les icônes
├── PWA_README.md              # Ce fichier
└── package.json               # Scripts npm mis à jour
```

## 🔍 Vérification de la PWA

### 1. Lighthouse (Chrome DevTools)
1. Ouvrez Chrome DevTools (F12)
2. Allez dans l'onglet "Lighthouse"
3. Sélectionnez "PWA"
4. Cliquez sur "Generate report"

### 2. Chrome DevTools - Application
1. Ouvrez Chrome DevTools (F12)
2. Allez dans l'onglet "Application"
3. Vérifiez :
   - **Manifest** : Le manifest est chargé correctement
   - **Service Workers** : Le service worker est enregistré
   - **Cache Storage** : Les assets sont mis en cache

### 3. Outils en ligne
- [PWA Checker](https://pwa-checker.web.app/)
- [Web App Manifest Validator](https://manifest-validator.appspot.com/)

## 🎨 Personnalisation

### Modifier le nom de l'application
Modifiez `public/manifest.json` :
```json
{
  "name": "Nouveau Nom",
  "short_name": "NomCourt"
}
```

Et dans `index.html` :
```html
<title>Nouveau Nom</title>
<meta name="application-name" content="Nouveau Nom" />
<meta name="apple-mobile-web-app-title" content="Nouveau Nom" />
```

### Modifier les couleurs
Dans `public/manifest.json` :
```json
{
  "theme_color": "#nouvelle_couleur",
  "background_color": "#autre_couleur"
}
```

Et dans `index.html` :
```html
<meta name="theme-color" content="#nouvelle_couleur" />
<meta name="background-color" content="#autre_couleur" />
```

### Modifier l'icône
1. Modifiez `public/icons/icon.svg`
2. Régénérez les PNG : `npm run build:icons`

### Modifier le Service Worker
Modifiez `public/sw.js` pour :
- Ajouter/supprimer des assets à mettre en cache
- Changer la stratégie de cache
- Ajouter des fonctionnalités offline avancées

## 📊 Stratégie de cache

Le Service Worker actuel utilise une stratégie **Cache First** :

1. **Requête entrante** → Vérifier si la réponse est dans le cache
2. **Si dans le cache** → Retourner la réponse du cache
3. **Si pas dans le cache** → Faire la requête réseau
4. **Si la requête réussit** → Mettre la réponse en cache pour les prochaines fois
5. **Si la requête échoue** → Retourner une page par défaut si disponible

**Exceptions** :
- Les requêtes POST ne sont pas mises en cache
- Les URLs contenant `/albert-` ou `webhook` ne sont pas mises en cache

## 🔄 Mises à jour automatiques

Le Service Worker est configuré pour :
- Se mettre à jour automatiquement quand un nouveau deployment est détecté
- Utiliser `skipWaiting()` pour activer immédiatement le nouveau SW
- Prendre le contrôle des clients existants avec `clients.claim()`

## 📱 Compatibilité navigateurs

| Navigateur | Support PWA | Support Service Worker | Installation |
|------------|-------------|------------------------|-------------|
| Chrome | ✅ Excellent | ✅ Oui | Barre d'adresse |
| Firefox | ✅ Bon | ✅ Oui | Menu |
| Safari | ✅ Bon | ✅ Oui | Partager |
| Edge | ✅ Excellent | ✅ Oui | Menu |
| Opera | ✅ Bon | ✅ Oui | Menu |

## 💡 Conseils pour une meilleure PWA

1. **Ajoutez des screenshots** : Ajoutez des captures d'écran dans `public/screenshots/` pour une meilleure présentation dans les stores.

2. **Testez sur mobile** : La PWA doit être testée sur différents appareils mobiles.

3. **Optimisez les assets** : Utilisez des images compressées pour réduire la taille du cache.

4. **Mettez à jour régulièrement** : Les utilisateurs s'attendent à des mises à jour fréquentes.

5. **Utilisez Workbox** : Pour des stratégies de cache plus avancées, considérez l'utilisation de Workbox au lieu d'un Service Worker personnalisé.

## 📚 Ressources utiles

- [MDN: Progressive Web Apps](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
- [MDN: Web App Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [MDN: Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Google PWA Guide](https://web.dev/progressive-web-apps/)
- [PWA Checklist](https://web.dev/pwa-checklist/)
- [RealFaviconGenerator](https://realfavicongenerator.net/)
- [PWA Compatibility](https://caniuse.com/#feat=web-app-manifest)

## 🎯 Prochaines étapes

1. **Générer les icônes PNG** avec `npm run build:icons`
2. **Tester la PWA** avec Lighthouse
3. **Déployer** sur un serveur HTTPS (requis pour le Service Worker)
4. **Soumettre** à votre store d'applications si souhaité

---

*Documentation générée pour Albert RAG PWA*
