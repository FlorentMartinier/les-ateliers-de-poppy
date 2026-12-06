import fs from 'node:fs';
import path from 'node:path';

const NEWS_DIR = 'public/content/news';
const IMAGES_DIR = 'public/assets/images/news';
const OUTPUT_FILE = 'public/assets/data/news.json';

// S'assurer que les dossiers existent
fs.mkdirSync(NEWS_DIR, { recursive: true });
fs.mkdirSync(IMAGES_DIR, { recursive: true });
fs.mkdirSync(path.dirname(OUTPUT_FILE), { recursive: true });

// 1. Lire toutes les actualités individuelles
const files = fs.readdirSync(NEWS_DIR).filter((f) => f.endsWith('.json'));
const allNews = files.map((file) => {
    const content = fs.readFileSync(path.join(NEWS_DIR, file), 'utf-8');
    return JSON.parse(content);
});

// Garder uniquement les actus actives et trier de la plus récente à la plus ancienne
const activeNews = allNews
    .filter((item) => item.active !== false)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

fs.writeFileSync(OUTPUT_FILE, JSON.stringify(activeNews, null, 2), 'utf-8');
console.log(`✅ ${activeNews.length} actualité(s) générée(s) dans ${OUTPUT_FILE}`);

// 2. Nettoyer les images orphelines (qui ne sont plus référencées dans aucune actu)
const usedImages = new Set(
    allNews
        .map((item) => item.image)
        .filter(Boolean)
        .map((imgPath) => path.basename(imgPath))
);

const storedImages = fs.readdirSync(IMAGES_DIR);
let deletedCount = 0;

for (const imgFile of storedImages) {
    if (!usedImages.has(imgFile)) {
        fs.unlinkSync(path.join(IMAGES_DIR, imgFile));
        deletedCount++;
        console.log(`🗑️ Image orpheline supprimée : ${imgFile}`);
    }
}

if (deletedCount === 0) {
    console.log('✨ Aucune image orpheline à nettoyer.');
}