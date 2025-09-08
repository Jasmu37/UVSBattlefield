const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Function to parse scraped image filename
function parseScrapedFilename(filename) {
    // Remove .jpg extension
    const nameWithoutExt = filename.replace('.jpg', '');
    
    // Parse pattern: {set}_{number}.jpg
    const match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(\d+)$/);
    
    if (match) {
        return {
            setCode: match[1],
            cardNumber: match[2]
        };
    }
    
    return null;
}

// Function to find card in database by set code and card number
function findCardInDatabase(db, setCode, cardNumber) {
    return new Promise((resolve, reject) => {
        // First try to find by set code and card number
        db.get(
            'SELECT * FROM cards WHERE set_name LIKE ? AND card_number = ?',
            [`%${setCode}%`, cardNumber],
            (err, row) => {
                if (err) {
                    reject(err);
                } else if (row) {
                    resolve(row);
                } else {
                    // If not found, try just by card number (in case set code doesn't match exactly)
                    db.get(
                        'SELECT * FROM cards WHERE card_number = ?',
                        [cardNumber],
                        (err, row) => {
                            if (err) {
                                reject(err);
                            } else {
                                resolve(row);
                            }
                        }
                    );
                }
            }
        );
    });
}

// Function to update card's image URL
function updateCardImageUrl(db, cardId, imageUrl) {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE cards SET image_url = ? WHERE id = ?',
            [imageUrl, cardId],
            function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes);
                }
            }
        );
    });
}

// Main function to process scraped images
async function updateWithScrapedImages() {
    console.log('🔍 Starting update with scraped images...');
    
    // Check if scraped_images folder exists
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    if (!fs.existsSync(scrapedImagesPath)) {
        console.log('❌ scraped_images folder not found!');
        console.log(`📁 Expected path: ${scrapedImagesPath}`);
        return;
    }
    
    // Get all image files
    const imageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    console.log(`📁 Found ${imageFiles.length} scraped image files`);
    
    if (imageFiles.length === 0) {
        console.log('❌ No image files found in scraped_images folder!');
        return;
    }
    
    // Show some sample files
    console.log('\n📋 Sample scraped image files:');
    imageFiles.slice(0, 10).forEach(file => {
        console.log(`  - ${file}`);
    });
    
    if (imageFiles.length > 10) {
        console.log(`  ... and ${imageFiles.length - 10} more`);
    }
    
    // Connect to database
    const db = new sqlite3.Database('cards.db');
    
    let processedCount = 0;
    let matchedCount = 0;
    let unmatchedCount = 0;
    const matchedFiles = [];
    const unmatchedFiles = [];
    
    console.log('\n🔄 Processing scraped images...');
    
    // Process each image file
    for (const filename of imageFiles) {
        processedCount++;
        
        if (processedCount % 100 === 0) {
            console.log(`Processing ${processedCount} of ${imageFiles.length}...`);
        }
        
        // Parse filename
        const parsed = parseScrapedFilename(filename);
        
        if (!parsed) {
            console.log(`⚠️  Could not parse filename: ${filename}`);
            unmatchedCount++;
            unmatchedFiles.push({
                filename,
                reason: 'Could not parse filename'
            });
            continue;
        }
        
        try {
            // Find matching card in database
            const card = await findCardInDatabase(db, parsed.setCode, parsed.cardNumber);
            
            if (card) {
                // Update card's image URL
                const imageUrl = `/scraped_images/${filename}`;
                await updateCardImageUrl(db, card.id, imageUrl);
                
                matchedCount++;
                matchedFiles.push({
                    filename,
                    cardName: card.name,
                    cardId: card.id,
                    setCode: parsed.setCode,
                    cardNumber: parsed.cardNumber,
                    imageUrl
                });
            } else {
                unmatchedCount++;
                unmatchedFiles.push({
                    filename,
                    setCode: parsed.setCode,
                    cardNumber: parsed.cardNumber,
                    reason: 'No matching card found in database'
                });
            }
        } catch (error) {
            console.error(`❌ Error processing ${filename}:`, error.message);
            unmatchedCount++;
            unmatchedFiles.push({
                filename,
                reason: `Error: ${error.message}`
            });
        }
    }
    
    // Report results
    console.log('\n📊 UPDATE RESULTS:');
    console.log('==================');
    console.log(`✅ Successfully matched and updated: ${matchedCount} cards`);
    console.log(`❌ Unmatched: ${unmatchedCount} files`);
    console.log(`📋 Total files processed: ${processedCount}`);
    
    // Show some examples of matched cards
    console.log('\n✅ Sample matched cards:');
    matchedFiles.slice(0, 10).forEach(match => {
        console.log(`  ${match.filename} → ${match.cardName} (ID: ${match.cardId})`);
    });
    
    if (matchedFiles.length > 10) {
        console.log(`  ... and ${matchedFiles.length - 10} more matched cards`);
    }
    
    // Show some examples of unmatched files
    console.log('\n❌ Sample unmatched files:');
    unmatchedFiles.slice(0, 10).forEach(unmatched => {
        console.log(`  ${unmatched.filename} - ${unmatched.reason}`);
    });
    
    if (unmatchedFiles.length > 10) {
        console.log(`  ... and ${unmatchedFiles.length - 10} more unmatched files`);
    }
    
    // Save detailed results to files
    fs.writeFileSync('scraped_matched_cards.json', JSON.stringify(matchedFiles, null, 2));
    fs.writeFileSync('scraped_unmatched_files.json', JSON.stringify(unmatchedFiles, null, 2));
    
    console.log('\n💾 Detailed results saved to:');
    console.log('  - scraped_matched_cards.json');
    console.log('  - scraped_unmatched_files.json');
    
    // Close database
    db.close();
    
    console.log('\n🎉 Update complete!');
    console.log(`📈 Success rate: ${((matchedCount / processedCount) * 100).toFixed(1)}%`);
}

// Run the script
updateWithScrapedImages().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
