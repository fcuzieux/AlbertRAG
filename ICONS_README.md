# Génération des icônes pour Albert RAG PWA

## Pré-requis

Pour générer les icônes PNG à partir du SVG, vous devez installer le package `sharp` :

```bash
npm install sharp --save-dev
```

## Génération des icônes

Exécutez le script de génération :

```bash
npm run build:icons
```

ou manuellement :

```bash
node scripts/generate-icons.js
```

## Icônes générées

Le script génère les icônes suivantes dans `public/icons/` :

- `icon-72x72.png` - Pour mobile (iOS)
- `icon-96x96.png` - Pour favicon standard
- `icon-128x128.png` - Pour Chrome
- `icon-144x144.png` - Pour Opera
- `icon-152x152.png` - Pour iPad
- `icon-192x192.png` - **Requis pour PWA**
- `icon-384x384.png` - Pour large screens
- `icon-512x512.png` - **Requis pour PWA**
- `icon-1024x1024.png` - Pour maskable icon

## Format SVG

Le fichier `public/icons/icon.svg` contient l'icône de base au format SVG. Ce fichier est utilisé :
- Comme favicon par défaut
- Comme source pour générer les PNG
- Comme icône pour certains navigateurs

## Structure de l'icône

L'icône actuelle représente "AR" (Albert RAG) avec :
- Un dégradé bleu foncé (#1a1a2e) à bleu clair (#4169e1)
- Les lettres AR en blanc
- Un contour blanc pour contraster

## Personnalisation

Pour modifier l'icône :

1. Modifier le fichier `public/icons/icon.svg`
2. Régénérer les PNG avec `npm run build:icons`
3. Redémarrer l'application

## Outils alternatifs

Si vous ne pouvez pas utiliser `sharp`, vous pouvez utiliser :

### ImageMagick (CLI)
```bash
# Convertir SVG en PNG
convert -background none -resize 192x192 public/icons/icon.svg public/icons/icon-192x192.png
```

### Outils en ligne
- [SVG to PNG Converter](https://svgtopng.com/)
- [CloudConvert](https://cloudconvert.com/svg-to-png)
- [RealFaviconGenerator](https://realfavicongenerator.net/) (recommandé pour une PWA complète)

### RealFaviconGenerator
Ce site génère automatiquement toutes les icônes nécessaires pour une PWA :
1. Téléchargez votre SVG sur https://realfavicongenerator.net/
2. Sélectionnez les options
3. Téléchargez le package
4. Remplacez le contenu de `public/icons/`

## Compatibilité navigateurs

| Navigateur | Icône utilisée | Format requis |
|------------|----------------|---------------|
| Chrome | manifest.json | PNG 192x192, 512x512 |
| Firefox | manifest.json | PNG 192x192, 512x512 |
| Safari | apple-touch-icon | PNG 180x180, 167x167 |
| Edge | manifest.json | PNG 192x192, 512x512 |

## Vérification

Pour vérifier que votre PWA est correctement configurée :

1. Ouvrez Chrome DevTools (F12)
2. Allez dans l'onglet "Application"
3. Sélectionnez "Manifest" pour vérifier le manifest
4. Sélectionnez "Service Workers" pour vérifier le SW
5. Utilisez Lighthouse pour auditer la PWA

## Ressources utiles

- [PWA Checklist](https://web.dev/pwa-checklist/)
- [Manifest Generator](https://app-manifest.firebaseapp.com/)
- [MDN: Manifest](https://developer.mozilla.org/en-US/docs/Web/Manifest)
- [MDN: Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
