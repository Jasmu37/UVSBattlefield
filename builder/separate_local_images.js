const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('📁 SEPARATING CARDS WITH LOCAL IMAGES');
console.log('=' .repeat(60));

async function separateLocalImages() {
    const db = new sqlite3.Database('cards.db');
    
    // Create the local_images folder if it doesn't exist
    const localImagesPath = path.join(__dirname, 'scraped_images', 'local_images');
    if (!fs.existsSync(localImagesPath)) {
        fs.mkdirSync(localImagesPath, { recursive: true });
        console.log(`📁 Created folder: ${localImagesPath}`);
    }
    
    // Get all cards with local images
    const cardsWithLocalImages = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE image_url LIKE '/scraped_images/%'
            ORDER BY set_name, card_number
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`📋 Found ${cardsWithLocalImages.count} cards with local images`);
    
    // Get all image files in scraped_images
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    const allImageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    
    console.log(`📁 Found ${allImageFiles.length} total image files`);
    
    // Separate files into local_images and remaining
    let movedToLocal = 0;
    let remainingFiles = [];
    
    for (const imageFile of allImageFiles) {
        // Check if this image file corresponds to a card with local image URL
        const correspondingCard = cardsWithLocalImages.find(card => 
            card.image_url === `/scraped_images/${imageFile}`
        );
        
        if (correspondingCard) {
            // Move to local_images folder
            const sourcePath = path.join(scrapedImagesPath, imageFile);
            const destPath = path.join(localImagesPath, imageFile);
            
            try {
                fs.copyFileSync(sourcePath, destPath);
                movedToLocal++;
                
                if (movedToLocal % 100 === 0) {
                    console.log(`  Moved ${movedToLocal} files to local_images...`);
                }
            } catch (error) {
                console.error(`❌ Error moving ${imageFile}: ${error.message}`);
            }
        } else {
            // Keep in remaining files
            remainingFiles.push(imageFile);
        }
    }
    
    // Create a summary file
    const summary = {
        totalImageFiles: allImageFiles.length,
        movedToLocalImages: movedToLocal,
        remainingFiles: remainingFiles.length,
        timestamp: new Date().toISOString(),
        movedFiles: cardsWithLocalImages.map(card => ({
            cardId: card.id,
            cardName: card.name,
            setName: card.set_name,
            cardNumber: card.card_number,
            imageFile: card.image_url.replace('/scraped_images/', '')
        }))
    };
    
    fs.writeFileSync('local_images_summary.json', JSON.stringify(summary, null, 2));
    
    // Print summary
    console.log('\n🎉 SEPARATION COMPLETE!');
    console.log('=' .repeat(60));
    console.log(`📊 SUMMARY:`);
    console.log(`  Total image files: ${allImageFiles.length}`);
    console.log(`  Moved to local_images/: ${movedToLocal}`);
    console.log(`  Remaining in scraped_images/: ${remainingFiles.length}`);
    
    console.log(`\n📁 FOLDER STRUCTURE:`);
    console.log(`  scraped_images/local_images/ → ${movedToLocal} files (cards with local URLs)`);
    console.log(`  scraped_images/ → ${remainingFiles.length} files (unmapped cards)`);
    
    console.log(`\n📄 Summary saved to: local_images_summary.json`);
    
    // Show some sample moved files
    if (summary.movedFiles.length > 0) {
        console.log(`\n🔍 Sample moved files:`);
        summary.movedFiles.slice(0, 5).forEach(file => {
            console.log(`  ${file.imageFile} → ${file.cardName} (${file.setName})`);
        });
    }
    
    // Show some remaining files
    if (remainingFiles.length > 0) {
        console.log(`\n❌ Sample remaining files:`);
        remainingFiles.slice(0, 10).forEach(file => {
            console.log(`  ${file}`);
        });
        
        if (remainingFiles.length > 10) {
            console.log(`  ... and ${remainingFiles.length - 10} more`);
        }
    }
    
    db.close();
}

separateLocalImages().catch(error => {
    console.error('❌ Separation failed:', error);
    process.exit(1);
});
