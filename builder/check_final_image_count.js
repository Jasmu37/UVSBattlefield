const sqlite3 = require('sqlite3').verbose();

console.log('📊 FINAL IMAGE COUNT CHECK');
console.log('=' .repeat(50));

async function checkFinalImageCount() {
    const db = new sqlite3.Database('cards.db');
    
    // Get total cards count
    const totalCards = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Get cards with scraped_images URLs
    const scrapedImagesCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Get cards with other URLs
    const otherUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Get cards with NULL URLs
    const nullUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NULL', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Calculate percentages
    const scrapedPercentage = ((scrapedImagesCount / totalCards) * 100).toFixed(1);
    const otherPercentage = ((otherUrlsCount / totalCards) * 100).toFixed(1);
    const nullPercentage = ((nullUrlsCount / totalCards) * 100).toFixed(1);
    
    console.log(`📊 FINAL DATABASE STATUS:`);
    console.log(`  Total cards in database: ${totalCards}`);
    console.log(`  Cards with /scraped_images/ URLs: ${scrapedImagesCount} (${scrapedPercentage}%)`);
    console.log(`  Cards with other URLs: ${otherUrlsCount} (${otherPercentage}%)`);
    console.log(`  Cards with NULL URLs: ${nullUrlsCount} (${nullPercentage}%)`);
    
    console.log(`\n🎯 SUMMARY:`);
    console.log(`  ✅ Cards with local images: ${scrapedImagesCount}`);
    console.log(`  ❌ Cards without local images: ${otherUrlsCount + nullUrlsCount}`);
    console.log(`  📈 Local image coverage: ${scrapedPercentage}%`);
    
    // Show breakdown by set for cards with local images
    console.log(`\n📋 BREAKDOWN BY SET (cards with local images):`);
    console.log('=' .repeat(50));
    
    const setBreakdown = await new Promise((resolve, reject) => {
        db.all(`
            SELECT set_name, COUNT(*) as count 
            FROM cards 
            WHERE image_url LIKE "/scraped_images/%" 
            GROUP BY set_name 
            ORDER BY count DESC
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    setBreakdown.forEach((set, index) => {
        console.log(`${(index + 1).toString().padStart(3)}. ${set.set_name}: ${set.count} cards`);
    });
    
    db.close();
}

checkFinalImageCount().catch(error => {
    console.error('❌ Check failed:', error);
    process.exit(1);
});
