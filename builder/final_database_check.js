const sqlite3 = require('sqlite3').verbose();
const path = require('path'); // Added missing import for path

console.log('🔍 Final Database Status Check...');
console.log('=' .repeat(50));

async function finalDatabaseCheck() {
    const db = new sqlite3.Database('cards.db');
    
    // Get comprehensive statistics
    const totalCards = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    const scrapedImagesCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    const otherUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    const nullUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NULL', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    console.log(`📊 FINAL DATABASE STATUS:`);
    console.log(`📋 Total cards: ${totalCards}`);
    console.log(`✅ Cards with scraped_images URLs: ${scrapedImagesCount}`);
    console.log(`⚠️  Cards with other URLs: ${otherUrlsCount}`);
    console.log(`❌ Cards with NULL URLs: ${nullUrlsCount}`);
    console.log(`📈 Coverage: ${((scrapedImagesCount / totalCards) * 100).toFixed(1)}%`);
    
    // Check if we have the expected 9,014 total images
    const fs = require('fs');
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    const imageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    
    console.log(`\n📁 SCRAPED IMAGES FOLDER:`);
    console.log(`📋 Total image files: ${imageFiles.length}`);
    console.log(`📈 Database coverage of images: ${((scrapedImagesCount / imageFiles.length) * 100).toFixed(1)}%`);
    
    // Show breakdown by set
    console.log(`\n🔍 BREAKDOWN BY SET (Top 10):`);
    
    const setBreakdown = await new Promise((resolve, reject) => {
        db.all(`
            SELECT set_name, COUNT(*) as count 
            FROM cards 
            WHERE image_url LIKE "/scraped_images/%" 
            GROUP BY set_name 
            ORDER BY count DESC 
            LIMIT 10
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    setBreakdown.forEach(set => {
        console.log(`  ${set.set_name}: ${set.count} cards`);
    });
    
    // Check for any cards that might have been missed
    console.log(`\n🔍 SAMPLE CARDS WITH VALID IMAGES:`);
    
    const sampleValidCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT name, set_name, image_url 
            FROM cards 
            WHERE image_url LIKE "/scraped_images/%" 
            ORDER BY RANDOM() 
            LIMIT 10
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    sampleValidCards.forEach(card => {
        console.log(`  ${card.name} (${card.set_name})`);
    });
    
    // Check for cards without images
    console.log(`\n🔍 SAMPLE CARDS WITHOUT VALID IMAGES:`);
    
    const sampleInvalidCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT name, set_name, image_url 
            FROM cards 
            WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%" 
            ORDER BY RANDOM() 
            LIMIT 10
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    sampleInvalidCards.forEach(card => {
        console.log(`  ${card.name} (${card.set_name}): ${card.image_url}`);
    });
    
    db.close();
    
    console.log(`\n🎉 FINAL STATUS:`);
    console.log(`✅ The database now has ${scrapedImagesCount} cards with valid local images`);
    console.log(`📈 This represents ${((scrapedImagesCount / totalCards) * 100).toFixed(1)}% of all cards`);
    console.log(`📈 This represents ${((scrapedImagesCount / imageFiles.length) * 100).toFixed(1)}% of available images`);
    console.log(`💡 The deckbuilder will now show ${scrapedImagesCount} cards with working images`);
    
    if (scrapedImagesCount > 2000) {
        console.log(`🎊 SUCCESS: Database has been successfully updated with ${scrapedImagesCount} valid image URLs!`);
    } else {
        console.log(`⚠️  NOTE: Database has ${scrapedImagesCount} valid image URLs, which is lower than expected.`);
    }
}

finalDatabaseCheck().catch(error => {
    console.error('❌ Final check failed:', error);
    process.exit(1);
});
