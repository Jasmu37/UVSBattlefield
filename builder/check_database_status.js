const sqlite3 = require('sqlite3').verbose();

console.log('🔍 Checking Database Status...');
console.log('=' .repeat(50));

async function checkDatabaseStatus() {
    const db = new sqlite3.Database('cards.db');
    
    // Check total cards
    const totalCards = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Check cards with scraped_images URLs
    const scrapedImagesCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Check cards with other URLs
    const otherUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    // Check cards with NULL URLs
    const nullUrlsCount = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url IS NULL', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    console.log(`📊 Database Status:`);
    console.log(`📋 Total cards: ${totalCards}`);
    console.log(`✅ Cards with scraped_images URLs: ${scrapedImagesCount}`);
    console.log(`⚠️  Cards with other URLs: ${otherUrlsCount}`);
    console.log(`❌ Cards with NULL URLs: ${nullUrlsCount}`);
    console.log(`📈 Coverage: ${((scrapedImagesCount / totalCards) * 100).toFixed(1)}%`);
    
    // Show some sample scraped_images URLs
    console.log('\n✅ Sample scraped_images URLs:');
    const sampleScraped = await new Promise((resolve, reject) => {
        db.all('SELECT name, image_url FROM cards WHERE image_url LIKE "/scraped_images/%" LIMIT 10', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    sampleScraped.forEach(card => {
        console.log(`  ${card.name} - ${card.image_url}`);
    });
    
    // Show some sample other URLs
    console.log('\n⚠️  Sample other URLs:');
    const sampleOther = await new Promise((resolve, reject) => {
        db.all('SELECT name, image_url FROM cards WHERE image_url IS NOT NULL AND image_url NOT LIKE "/scraped_images/%" LIMIT 10', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    sampleOther.forEach(card => {
        console.log(`  ${card.name} - ${card.image_url}`);
    });
    
    db.close();
}

checkDatabaseStatus().catch(error => {
    console.error('❌ Check failed:', error);
    process.exit(1);
});
