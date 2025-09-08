const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

console.log('🚀 SCRIPT STARTING...');
console.log('=' .repeat(50));

// Function to parse scraped image filename
function parseScrapedFilename(filename) {
    console.log(`   🔍 Parsing filename: ${filename}`);
    // Remove .jpg extension
    const nameWithoutExt = filename.replace('.jpg', '');
    
    // Parse pattern: {set}_{number}.jpg
    const match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(\d+)$/);
    
    if (match) {
        const result = {
            setCode: match[1],
            cardNumber: match[2]
        };
        console.log(`   ✅ Parsed: setCode=${result.setCode}, cardNumber=${result.cardNumber}`);
        return result;
    }
    
    console.log(`   ❌ Could not parse filename: ${filename}`);
    return null;
}

// Function to find card in database by set code and card number
function findCardInDatabase(db, setCode, cardNumber) {
    return new Promise((resolve, reject) => {
        console.log(`   🔍 Searching database for setCode=${setCode}, cardNumber=${cardNumber}`);
        
        // First try to find by set code and card number
        db.get(
            'SELECT * FROM cards WHERE set_name LIKE ? AND card_number = ?',
            [`%${setCode}%`, cardNumber],
            (err, row) => {
                if (err) {
                    console.log(`   ❌ Database error: ${err.message}`);
                    reject(err);
                } else if (row) {
                    console.log(`   ✅ Found card: ${row.name} (ID: ${row.id})`);
                    resolve(row);
                } else {
                    console.log(`   ⚠️  No exact match, trying by card number only...`);
                    // If not found, try just by card number (in case set code doesn't match exactly)
                    db.get(
                        'SELECT * FROM cards WHERE card_number = ?',
                        [cardNumber],
                        (err, row) => {
                            if (err) {
                                console.log(`   ❌ Database error: ${err.message}`);
                                reject(err);
                            } else if (row) {
                                console.log(`   ✅ Found card by number only: ${row.name} (ID: ${row.id})`);
                                resolve(row);
                            } else {
                                console.log(`   ❌ No card found for number: ${cardNumber}`);
                                resolve(null);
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
        console.log(`   🔄 Updating card ID ${cardId} with image URL: ${imageUrl}`);
        
        db.run(
            'UPDATE cards SET image_url = ? WHERE id = ?',
            [imageUrl, cardId],
            function(err) {
                if (err) {
                    console.log(`   ❌ Update error: ${err.message}`);
                    reject(err);
                } else {
                    console.log(`   ✅ Successfully updated card ID ${cardId}`);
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
    console.log(`📁 Checking for scraped_images folder at: ${scrapedImagesPath}`);
    
    if (!fs.existsSync(scrapedImagesPath)) {
        console.log('❌ scraped_images folder not found!');
        console.log(`📁 Expected path: ${scrapedImagesPath}`);
        return;
    }
    
    console.log('✅ scraped_images folder found!');
    
    // Get all image files
    console.log('📋 Reading directory contents...');
    const allFiles = fs.readdirSync(scrapedImagesPath);
    console.log(`📁 Found ${allFiles.length} total files in directory`);
    
    const imageFiles = allFiles.filter(file => file.endsWith('.jpg'));
    console.log(`📁 Found ${imageFiles.length} scraped image files`);
    
    if (imageFiles.length === 0) {
        console.log('❌ No image files found in scraped_images folder!');
        console.log('📋 All files in directory:');
        allFiles.slice(0, 20).forEach(file => console.log(`   - ${file}`));
        if (allFiles.length > 20) {
            console.log(`   ... and ${allFiles.length - 20} more`);
        }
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
    console.log('\n🗄️  Connecting to database...');
    const db = new sqlite3.Database('cards.db', (err) => {
        if (err) {
            console.error('❌ Database connection error:', err.message);
            return;
        }
        console.log('✅ Database connected successfully');
    });
    
    let processedCount = 0;
    let matchedCount = 0;
    let unmatchedCount = 0;
    const matchedFiles = [];
    const unmatchedFiles = [];
    
    console.log('\n🔄 Processing scraped images...');
    console.log(`📊 Total files to process: ${imageFiles.length}`);
    
    // Process each image file
    for (const filename of imageFiles) {
        processedCount++;
        
        console.log(`\n📁 Processing file ${processedCount}/${imageFiles.length}: ${filename}`);
        
        if (processedCount % 10 === 0) {
            console.log(`\n📊 PROGRESS UPDATE: ${processedCount}/${imageFiles.length} files processed`);
            console.log(`   ✅ Matched: ${matchedCount}`);
            console.log(`   ❌ Unmatched: ${unmatchedCount}`);
            console.log(`   📈 Success rate: ${((matchedCount / processedCount) * 100).toFixed(1)}%`);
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
            console.log(`🔍 Looking for matching card...`);
            const card = await findCardInDatabase(db, parsed.setCode, parsed.cardNumber);
            
            if (card) {
                // Update card's image URL
                const imageUrl = `/scraped_images/${filename}`;
                console.log(`🔄 Updating card with image URL...`);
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
                
                console.log(`✅ Successfully matched and updated: ${card.name}`);
            } else {
                unmatchedCount++;
                unmatchedFiles.push({
                    filename,
                    setCode: parsed.setCode,
                    cardNumber: parsed.cardNumber,
                    reason: 'No matching card found in database'
                });
                
                console.log(`❌ No matching card found for: ${filename}`);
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
    console.log('\n' + '=' .repeat(50));
    console.log('📊 FINAL UPDATE RESULTS:');
    console.log('=' .repeat(50));
    console.log(`✅ Successfully matched and updated: ${matchedCount} cards`);
    console.log(`❌ Unmatched: ${unmatchedCount} files`);
    console.log(`📋 Total files processed: ${processedCount}`);
    console.log(`📈 Final success rate: ${((matchedCount / processedCount) * 100).toFixed(1)}%`);
    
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
    console.log('\n💾 Saving detailed results...');
    fs.writeFileSync('scraped_matched_cards.json', JSON.stringify(matchedFiles, null, 2));
    fs.writeFileSync('scraped_unmatched_files.json', JSON.stringify(unmatchedFiles, null, 2));
    
    console.log('\n💾 Detailed results saved to:');
    console.log('  - scraped_matched_cards.json');
    console.log('  - scraped_unmatched_files.json');
    
    // Close database
    console.log('\n🔒 Closing database connection...');
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err);
        } else {
            console.log('✅ Database connection closed');
        }
    });
    
    console.log('\n🎉 Update complete!');
    console.log(`📈 Final success rate: ${((matchedCount / processedCount) * 100).toFixed(1)}%`);
}

// Run the script
console.log('🚀 Starting main function...');
updateWithScrapedImages().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
