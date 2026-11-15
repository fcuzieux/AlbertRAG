/**
 * Script pour générer les icônes PNG à partir du SVG
 * Pré-requis: npm install sharp
 * Exécution: node scripts/generate-icons.js
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const ICON_SIZES = [72, 96, 128, 144, 152, 192, 384, 512, 1024];
const INPUT_SVG = path.join(__dirname, '..', 'public', 'icons', 'icon.svg');
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'icons');

// Créer le dossier de sortie si inexistant
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function generateIcons() {
  console.log('Génération des icônes PNG à partir du SVG...');
  
  try {
    const svgContent = fs.readFileSync(INPUT_SVG, 'utf8');
    
    for (const size of ICON_SIZES) {
      const outputPath = path.join(OUTPUT_DIR, `icon-${size}x${size}.png`);
      
      await sharp(Buffer.from(svgContent))
        .resize(size, size)
        .png()
        .toFile(outputPath);
      
      console.log(`✓ Icône ${size}x${size} générée`);
    }
    
    console.log('\n✅ Toutes les icônes ont été générées avec succès !');
    console.log(`Dossier: ${OUTPUT_DIR}`);
  } catch (error) {
    console.error('❌ Erreur lors de la génération des icônes:', error);
    process.exit(1);
  }
}

// Alternative si sharp n'est pas disponible
function generatePlaceholderIcons() {
  console.log('sharp non disponible. Création de placeholders SVG...');
  
  const svgContent = fs.readFileSync(INPUT_SVG, 'utf8');
  
  for (const size of ICON_SIZES) {
    const outputPath = path.join(OUTPUT_DIR, `icon-${size}x${size}.png`);
    // Créer un fichier SVG redimensionné comme placeholder
    const svgResized = svgContent.replace(
      'viewBox="0 0 512 512"',
      `viewBox="0 0 ${size} ${size}"`
    );
    fs.writeFileSync(outputPath.replace('.png', '.svg'), svgResized);
    console.log(`✓ Placeholder SVG ${size}x${size} créé`);
  }
  
  console.log('\n⚠️  Pour générer les vraies icônes PNG:');
  console.log('1. Installez sharp: npm install sharp');
  console.log('2. Exécutez: node scripts/generate-icons.js');
}

// Essayer avec sharp, sinon utiliser des placeholders
try {
  generateIcons();
} catch (e) {
  if (e.code === 'MODULE_NOT_FOUND' && e.message.includes('sharp')) {
    generatePlaceholderIcons();
  } else {
    throw e;
  }
}
