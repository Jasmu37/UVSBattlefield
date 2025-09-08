const fs = require('fs');
const path = require('path');
const https = require('https');
const sqlite3 = require('sqlite3').verbose();

// Configuration
const DATABASE_PATH = path.join(__dirname, 'cards.db');
const FINAL_IMAGES_DIR = path.join(__dirname, 'final_images');
const BATCH_SIZE = 10; // Download 10 images at once
const DELAY_BETWEEN_BATCHES = 1000; // 1 second delay between batches

/**
 * Create directory if it doesn't exist
 */
function ensureDirectoryExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`📁 Created directory: ${dirPath}`);
    }
}

/**
 * Extract set code from universus.cards image URL
 * Example: "https://universus.cards/cards/tmnt01/001.jpg" -> "tmnt01"
 */
function extractSetCodeFromUrl(imageUrl) {
    if (!imageUrl) return null;
    
    const match = imageUrl.match(/\/cards\/([^\/]+)\//);
    return match ? match[1] : null;
}

/**
 * Download a single image
 */
function downloadImage(imageUrl, outputPath) {
    return new Promise((resolve, reject) => {
        // Skip if file already exists
        if (fs.existsSync(outputPath)) {
            console.log(`⏭️  Skipping existing: ${path.basename(outputPath)}`);
            resolve(true);
            return;
        }
        
        const file = fs.createWriteStream(outputPath);
        
        https.get(imageUrl, (response) => {
            if (response.statusCode !== 200) {
                reject(new Error(`HTTP ${response.statusCode}: ${imageUrl}`));
                return;
            }
            
            response.pipe(file);
            
            file.on('finish', () => {
                file.close();
                console.log(`✅ Downloaded: ${path.basename(outputPath)}`);
                resolve(true);
            });
            
            file.on('error', (err) => {
                fs.unlink(outputPath, () => {}); // Delete partial file
                reject(err);
            });
            
        }).on('error', (err) => {
            reject(err);
        });
    });
}

/**
 * Get all cards with universus.cards image URLs from original JSON
 */
function getAllCardsWithImages() {
    console.log('🔍 Getting all cards with universus.cards image URLs from original JSON...');
    
    try {
        const COMPLETE_CARD_DATABASE = path.join(__dirname, '..', 'src', 'complete_card_database.json');
        const data = JSON.parse(fs.readFileSync(COMPLETE_CARD_DATABASE, 'utf8'));
        
        // Filter cards that have universus.cards or uvsultra.com image URLs
        const cardsWithImages = data.filter(card => {
            return card.image && 
                   (card.image.includes('universus.cards') || card.image.includes('uvsultra.com'));
        });
        
        console.log(`📋 Found ${cardsWithImages.length} cards with universus.cards images`);
        
        // Convert to format expected by rest of script
        return cardsWithImages.map(card => ({
            id: card.id,
            name: card.name,
            set_name: card.set,
            card_number: card.number,
            image_url: card.image
        }));
        
    } catch (error) {
        console.error('❌ Error reading complete card database:', error);
        throw error;
    }
}

/**
 * Process cards in batches to avoid overwhelming the server
 */
async function processBatch(cards, startIndex, endIndex) {
    const batch = cards.slice(startIndex, endIndex);
    const downloadPromises = [];
    
    console.log(`\n📦 Processing batch ${Math.floor(startIndex / BATCH_SIZE) + 1} (cards ${startIndex + 1}-${endIndex})...`);
    
    for (const card of batch) {
        const setCode = extractSetCodeFromUrl(card.image_url);
        
        if (!setCode) {
            console.log(`⚠️  Could not extract set code from: ${card.image_url}`);
            continue;
        }
        
        // Create set directory
        const setDir = path.join(FINAL_IMAGES_DIR, setCode);
        ensureDirectoryExists(setDir);
        
        // Determine filename from URL
        const urlParts = card.image_url.split('/');
        const originalFilename = urlParts[urlParts.length - 1];
        const outputPath = path.join(setDir, originalFilename);
        
        // Add to download queue
        downloadPromises.push(
            downloadImage(card.image_url, outputPath)
                .catch(err => {
                    console.error(`❌ Failed to download ${card.image_url}:`, err.message);
                    return false;
                })
        );
    }
    
    // Wait for all downloads in this batch to complete
    const results = await Promise.all(downloadPromises);
    const successCount = results.filter(result => result === true).length;
    
    console.log(`📊 Batch complete: ${successCount}/${batch.length} downloads successful`);
    
    return successCount;
}

/**
 * Main scraping function
 */
async function scrapeAllImagesFromUniversus() {
    console.log('\n🚀 === FINAL COMPREHENSIVE IMAGE SCRAPER ===');
    console.log('📥 Scraping ALL images from universus.cards and organizing by set\n');
    
    try {
        // Ensure final_images directory exists
        ensureDirectoryExists(FINAL_IMAGES_DIR);
        
        // Get all cards with universus.cards URLs
        const cards = getAllCardsWithImages();
        
        if (cards.length === 0) {
            console.log('ℹ️  No cards found with universus.cards image URLs');
            return;
        }
        
        // Group cards by set for reporting
        const setGroups = {};
        cards.forEach(card => {
            const setCode = extractSetCodeFromUrl(card.image_url);
            if (setCode) {
                if (!setGroups[setCode]) setGroups[setCode] = [];
                setGroups[setCode].push(card);
            }
        });
        
        console.log(`📊 Found images from ${Object.keys(setGroups).length} different sets:`);
        Object.entries(setGroups).forEach(([setCode, setCards]) => {
            console.log(`   📁 ${setCode}: ${setCards.length} images`);
        });
        console.log('');
        
        // Process cards in batches
        let totalDownloaded = 0;
        const totalBatches = Math.ceil(cards.length / BATCH_SIZE);
        
        for (let i = 0; i < cards.length; i += BATCH_SIZE) {
            const endIndex = Math.min(i + BATCH_SIZE, cards.length);
            const downloaded = await processBatch(cards, i, endIndex);
            totalDownloaded += downloaded;
            
            // Delay between batches to be respectful to the server
            if (i + BATCH_SIZE < cards.length) {
                console.log(`⏳ Waiting ${DELAY_BETWEEN_BATCHES}ms before next batch...`);
                await new Promise(resolve => setTimeout(resolve, DELAY_BETWEEN_BATCHES));
            }
        }
        
        // Final report
        console.log('\n🎉 === SCRAPING COMPLETE ===');
        console.log(`📊 Total images downloaded: ${totalDownloaded}/${cards.length}`);
        console.log(`📁 Images organized in: ${FINAL_IMAGES_DIR}`);
        console.log(`🗂️  Set folders created: ${Object.keys(setGroups).length}`);
        
        // List all created directories
        console.log('\n📋 Set folders created:');
        const createdDirs = fs.readdirSync(FINAL_IMAGES_DIR);
        createdDirs.sort().forEach((dir, i) => {
            const dirPath = path.join(FINAL_IMAGES_DIR, dir);
            if (fs.statSync(dirPath).isDirectory()) {
                const fileCount = fs.readdirSync(dirPath).length;
                console.log(`   ${i + 1}. ${dir} (${fileCount} images)`);
            }
        });
        
        console.log('\n✅ All images scraped and organized successfully!');
        
    } catch (error) {
        console.error('❌ Error during scraping:', error);
        throw error;
    }
}

// Run the script
if (require.main === module) {
    scrapeAllImagesFromUniversus()
        .then(() => {
            console.log('✅ Script completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Script failed:', error);
            process.exit(1);
        });
}
