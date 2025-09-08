const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Parse scraped image filename: {set}_{number}.jpg
function parseScrapedFilename(filename) {
    const nameWithoutExt = filename.replace('.jpg', '');
    const match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(\d+)$/);
    
    if (match) {
        return {
            setCode: match[1],
            cardNumber: match[2]
        };
    }
    return null;
}

// Find card in database
function findCardInDatabase(db, setCode, cardNumber) {
    return new Promise((resolve, reject) => {
        db.get(
            'SELECT * FROM cards WHERE set_name LIKE ? AND card_number = ?',
            [`%${setCode}%`, cardNumber],
            (err, row) => {
                if (err) reject(err);
                else resolve(row);
            }
        );
    });
}

// Update card's image URL
function updateCardImageUrl(db, cardId, imageUrl) {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE cards SET image_url = ? WHERE id = ?',
            [imageUrl, cardId],
            function(err) {
                if (err) reject(err);
                else resolve(this.changes);
            }
        );
    });
}

// Main function
async function updateWithScrapedImages() {
    console.log('🔍 Starting update with scraped images...');
    
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    if (!fs.existsSync(scrapedImagesPath)) {
        console.log('❌ scraped_images folder not found!');
        return;
    }
    
    const imageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    console.log(`📁 Found ${imageFiles.length} scraped image files`);
    
    const db = new sqlite3.Database('cards.db');
    let matchedCount = 0;
    let unmatchedCount = 0;
    
    console.log('\n🔄 Processing scraped images...');
    
    for (const filename of imageFiles) {
        const parsed = parseScrapedFilename(filename);
        
        if (!parsed) {
            console.log(`⚠️  Could not parse: ${filename}`);
            unmatchedCount++;
            continue;
        }
        
        try {
            const card = await findCardInDatabase(db, parsed.setCode, parsed.cardNumber);
            
            if (card) {
                const imageUrl = `/scraped_images/${filename}`;
                await updateCardImageUrl(db, card.id, imageUrl);
                matchedCount++;
                
                if (matchedCount % 50 === 0) {
                    console.log(`✅ Updated ${matchedCount} cards...`);
                }
            } else {
                unmatchedCount++;
            }
        } catch (error) {
            console.error(`❌ Error processing ${filename}:`, error.message);
            unmatchedCount++;
        }
    }
    
    console.log('\n📊 RESULTS:');
    console.log(`✅ Successfully updated: ${matchedCount} cards`);
    console.log(`❌ Unmatched: ${unmatchedCount} files`);
    console.log(`📈 Success rate: ${((matchedCount / imageFiles.length) * 100).toFixed(1)}%`);
    
    db.close();
}

updateWithScrapedImages().catch(console.error);
