const sqlite3 = require('sqlite3').verbose();

console.log('🔍 Verifying Database Updates...');
console.log('=' .repeat(50));

async function verifyDatabaseUpdates() {
    const db = new sqlite3.Database('cards.db');
    
    // Check if the smart update results file exists
    const fs = require('fs');
    let smartUpdateResults = null;
    
    if (fs.existsSync('smart_update_results.json')) {
        try {
            smartUpdateResults = JSON.parse(fs.readFileSync('smart_update_results.json', 'utf8'));
            console.log('📋 Smart Update Results File Found:');
            console.log(`  - Total unmatched files processed: ${smartUpdateResults.summary.totalUnmatchedFilesProcessed}`);
            console.log(`  - Newly matched: ${smartUpdateResults.summary.newlyMatched}`);
            console.log(`  - Success rate: ${smartUpdateResults.summary.successRate}`);
        } catch (error) {
            console.log('❌ Error reading smart update results file:', error.message);
        }
    } else {
        console.log('❌ Smart update results file not found');
    }
    
    // Check current database status
    console.log('\n📊 Current Database Status:');
    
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
    
    console.log(`📋 Total cards: ${totalCards}`);
    console.log(`✅ Cards with scraped_images URLs: ${scrapedImagesCount}`);
    console.log(`⚠️  Cards with other URLs: ${otherUrlsCount}`);
    console.log(`❌ Cards with NULL URLs: ${nullUrlsCount}`);
    console.log(`📈 Coverage: ${((scrapedImagesCount / totalCards) * 100).toFixed(1)}%`);
    
    // Check for some specific cards that should have been updated
    console.log('\n🔍 Checking Specific Updated Cards:');
    
    const specificCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, image_url 
            FROM cards 
            WHERE name IN ('Andrew Olexa', 'Kings Games', 'James Hata', 'Fantasy Shop Comics and Games', 'Pigeon Games')
            ORDER BY name
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    specificCards.forEach(card => {
        console.log(`  ${card.name} (${card.set_name}): ${card.image_url || 'NULL'}`);
    });
    
    // Check for 4pointpromo cards specifically
    console.log('\n🔍 Checking 4pointpromo Cards:');
    
    const fourPointPromoCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, image_url 
            FROM cards 
            WHERE set_name = '4 Points Promos' 
            ORDER BY card_number 
            LIMIT 10
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    fourPointPromoCards.forEach(card => {
        console.log(`  ${card.name}: ${card.image_url || 'NULL'}`);
    });
    
    // Check if there are any cards with 4pointpromo in the image_url
    const fourPointPromoImageUrls = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url LIKE "%4pointpromo%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    console.log(`\n📊 Cards with 4pointpromo in image_url: ${fourPointPromoImageUrls}`);
    
    // Check the most recent updates
    console.log('\n🔍 Most Recent Cards with scraped_images URLs:');
    
    const recentScrapedCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, image_url 
            FROM cards 
            WHERE image_url LIKE "/scraped_images/%" 
            ORDER BY id DESC 
            LIMIT 10
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    recentScrapedCards.forEach(card => {
        console.log(`  ID: ${card.id}, ${card.name} (${card.set_name}): ${card.image_url}`);
    });
    
    db.close();
    
    console.log('\n🎉 Verification complete!');
    
    if (smartUpdateResults && scrapedImagesCount < smartUpdateResults.summary.newlyMatched) {
        console.log('⚠️  WARNING: Database appears to have fewer updated cards than reported by smart update script!');
        console.log('   This suggests the database updates may not have persisted properly.');
    } else if (scrapedImagesCount >= smartUpdateResults.summary.newlyMatched) {
        console.log('✅ Database updates appear to be consistent with smart update results.');
    }
}

verifyDatabaseUpdates().catch(error => {
    console.error('❌ Verification failed:', error);
    process.exit(1);
});
