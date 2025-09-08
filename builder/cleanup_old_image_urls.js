const sqlite3 = require('sqlite3').verbose();

console.log('🧹 Starting Image URL Cleanup Script...');
console.log('=' .repeat(60));

// Function to cleanup old image URLs
async function cleanupOldImageUrls() {
    console.log('🗄️  Connecting to database...');
    const db = new sqlite3.Database('cards.db');
    
    // First, let's see what we're working with
    console.log('📊 Analyzing current image URL status...');
    
    // Count total cards
    const totalCards = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Count cards with scraped_images URLs
    const scrapedImagesCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Count cards with other URLs (old URLs)
    const oldUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Count cards with NULL URLs
    const nullUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NULL', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    console.log('\n📊 Current Database Status:');
    console.log('=' .repeat(40));
    console.log(`📋 Total cards: ${totalCards}`);
    console.log(`✅ Cards with scraped_images URLs: ${scrapedImagesCount}`);
    console.log(`⚠️  Cards with old URLs: ${oldUrlsCount}`);
    console.log(`❌ Cards with NULL URLs: ${nullUrlsCount}`);
    
    // Show some examples of old URLs
    console.log('\n🔍 Sample cards with old URLs:');
    const oldUrlExamples = await new Promise((resolve, reject) => {
        db.all('SELECT id, name, set_name, image_url FROM cards WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%" LIMIT 10', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    oldUrlExamples.forEach(card => {
        console.log(`  ID: ${card.id}, Name: ${card.name}, Set: ${card.set_name}`);
        console.log(`    Old URL: ${card.image_url}`);
    });
    
    if (oldUrlsCount > 10) {
        console.log(`  ... and ${oldUrlsCount - 10} more cards with old URLs`);
    }
    
    // Proceed with cleanup
    console.log('\n🧹 Starting cleanup process...');
    
    if (oldUrlsCount === 0) {
        console.log('✅ No old URLs found! Database is already clean.');
        db.close();
        return;
    }
    
    // Update all cards with old URLs to NULL
    const updateResult = await new Promise((resolve, reject) => {
        db.run(
            'UPDATE cards SET image_url = NULL WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%"',
            function(err) {
                if (err) reject(err);
                else resolve(this.changes);
            }
        );
    });
    
    console.log(`✅ Successfully updated ${updateResult} cards to have NULL image_url`);
    
    // Verify the cleanup
    console.log('\n📊 Post-Cleanup Status:');
    console.log('=' .repeat(40));
    
    const finalScrapedCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    const finalNullCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NULL', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    console.log(`✅ Cards with scraped_images URLs: ${finalScrapedCount}`);
    console.log(`❌ Cards with NULL URLs: ${finalNullCount}`);
    console.log(`📋 Total cards: ${totalCards}`);
    
    // Calculate coverage
    const coveragePercentage = ((finalScrapedCount / totalCards) * 100).toFixed(1);
    console.log(`📈 Image coverage: ${coveragePercentage}% (${finalScrapedCount}/${totalCards} cards have images)`);
    
    console.log('\n🎉 Cleanup complete!');
    console.log('💡 The deckbuilder will now only show images for cards with valid local image URLs.');
    
    db.close();
}

// Run the cleanup
cleanupOldImageUrls().catch(error => {
    console.error('❌ Cleanup failed:', error);
    process.exit(1);
});
