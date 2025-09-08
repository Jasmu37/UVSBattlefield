const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

console.log('🧠 Starting Smart Update Script...');
console.log('=' .repeat(60));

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

// Function to normalize card numbers (remove leading zeros)
function normalizeCardNumber(cardNumber) {
    return parseInt(cardNumber, 10).toString();
}

// Function to create set code translation map
function createSetCodeTranslationMap(db) {
    return new Promise((resolve, reject) => {
        console.log('🗺️  Creating set code translation map...');
        
        // Get all unique set names from database
        db.all('SELECT DISTINCT set_name FROM cards ORDER BY set_name', (err, sets) => {
            if (err) {
                reject(err);
                return;
            }
            
            const translationMap = new Map();
            
            // Create mappings for common patterns
            sets.forEach(set => {
                const setName = set.set_name;
                
                // Remove spaces and convert to lowercase for matching
                const normalizedSetName = setName.replace(/\s+/g, '').toLowerCase();
                
                // Create multiple possible mappings
                const possibleCodes = [
                    normalizedSetName,
                    setName.replace(/\s+/g, '').toLowerCase(),
                    setName.replace(/\s+/g, '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase(),
                    setName.split(' ').map(word => word.toLowerCase()).join(''),
                    setName.split(' ').map(word => word.toLowerCase()).join('_'),
                    setName.replace(/\s+/g, '_').toLowerCase()
                ];
                
                // Add all possible mappings
                possibleCodes.forEach(code => {
                    if (code && code.length > 0) {
                        translationMap.set(code, setName);
                    }
                });
                
                // Special cases for known patterns
                if (setName.includes('4 Points Promos')) {
                    translationMap.set('4pointpromo', setName);
                    translationMap.set('4pointpromos', setName);
                }
                if (setName.includes('5 Points Promos')) {
                    translationMap.set('5pointpromo', setName);
                    translationMap.set('5pointpromos', setName);
                }
                if (setName.includes('6 Points Promos')) {
                    translationMap.set('6pointpromo', setName);
                    translationMap.set('6pointpromos', setName);
                }
                if (setName.includes('Champion Promos')) {
                    translationMap.set('championpromo', setName);
                    translationMap.set('championpromos', setName);
                }
                if (setName.includes('Legacy promos')) {
                    translationMap.set('legacypromo', setName);
                    translationMap.set('legacypromos', setName);
                }
            });
            
            console.log(`📊 Created ${translationMap.size} set code translations`);
            
            // Show some sample translations
            console.log('\n📋 Sample set code translations:');
            let count = 0;
            for (const [code, setName] of translationMap) {
                if (count < 10) {
                    console.log(`  ${code} → ${setName}`);
                    count++;
                } else {
                    break;
                }
            }
            
            resolve(translationMap);
        });
    });
}

// Function to find card in database with smart matching
function findCardInDatabase(db, setCode, cardNumber, translationMap) {
    return new Promise((resolve, reject) => {
        const normalizedCardNumber = normalizeCardNumber(cardNumber);
        
        // Method 1: Try exact set name match using translation map
        const translatedSetName = translationMap.get(setCode.toLowerCase());
        
        if (translatedSetName) {
            db.get(
                'SELECT * FROM cards WHERE set_name = ? AND card_number = ?',
                [translatedSetName, normalizedCardNumber],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else if (row) {
                        resolve({ card: row, method: 'exact_translated_set' });
                    } else {
                        // Method 2: Try partial set name match
                        db.get(
                            'SELECT * FROM cards WHERE set_name LIKE ? AND card_number = ?',
                            [`%${setCode}%`, normalizedCardNumber],
                            (err, row) => {
                                if (err) {
                                    reject(err);
                                } else if (row) {
                                    resolve({ card: row, method: 'partial_set_match' });
                                } else {
                                    // Method 3: Try just by card number
                                    db.get(
                                        'SELECT * FROM cards WHERE card_number = ?',
                                        [normalizedCardNumber],
                                        (err, row) => {
                                            if (err) {
                                                reject(err);
                                            } else {
                                                resolve({ card: row, method: 'number_only' });
                                            }
                                        }
                                    );
                                }
                            }
                        );
                    }
                }
            );
        } else {
            // Method 2: Try partial set name match
            db.get(
                'SELECT * FROM cards WHERE set_name LIKE ? AND card_number = ?',
                [`%${setCode}%`, normalizedCardNumber],
                (err, row) => {
                    if (err) {
                        reject(err);
                    } else if (row) {
                        resolve({ card: row, method: 'partial_set_match' });
                    } else {
                        // Method 3: Try just by card number
                        db.get(
                            'SELECT * FROM cards WHERE card_number = ?',
                            [normalizedCardNumber],
                            (err, row) => {
                                if (err) {
                                    reject(err);
                                } else {
                                    resolve({ card: row, method: 'number_only' });
                                }
                            }
                        );
                    }
                }
            );
        }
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

// Main function to process unmatched files
async function processUnmatchedFiles() {
    console.log('📁 Reading unmatched files report...');
    
    // Load the unmatched files report
    if (!fs.existsSync('scraped_unmatched_files.json')) {
        console.error('❌ scraped_unmatched_files.json not found! Run the analysis script first.');
        return;
    }
    
    const report = JSON.parse(fs.readFileSync('scraped_unmatched_files.json', 'utf8'));
    const unmatchedFiles = report.unmatchedFiles;
    
    console.log(`📋 Found ${unmatchedFiles.length} unmatched files to process`);
    
    // Connect to database
    console.log('🗄️  Connecting to database...');
    const db = new sqlite3.Database('cards.db');
    
    // Create translation map
    const translationMap = await createSetCodeTranslationMap(db);
    
    // Process unmatched files
    console.log('\n🔄 Processing unmatched files...');
    
    let processedCount = 0;
    let matchedCount = 0;
    let stillUnmatchedCount = 0;
    const newlyMatchedFiles = [];
    const stillUnmatchedFiles = [];
    const matchMethodCounts = {};
    
    for (const unmatchedFile of unmatchedFiles) {
        processedCount++;
        
        if (processedCount % 500 === 0) {
            console.log(`Processing ${processedCount} of ${unmatchedFiles.length}...`);
        }
        
        const { filename, setCode, cardNumber } = unmatchedFile;
        
        try {
            // Try to find matching card with smart matching
            const result = await findCardInDatabase(db, setCode, cardNumber, translationMap);
            
            if (result.card) {
                // Update card's image URL
                const imageUrl = `/scraped_images/${filename}`;
                await updateCardImageUrl(db, result.card.id, imageUrl);
                
                matchedCount++;
                newlyMatchedFiles.push({
                    filename,
                    cardName: result.card.name,
                    cardId: result.card.id,
                    setCode,
                    cardNumber,
                    normalizedCardNumber: normalizeCardNumber(cardNumber),
                    matchMethod: result.method,
                    databaseSetName: result.card.set_name,
                    databaseCardNumber: result.card.card_number,
                    imageUrl
                });
                
                // Track match methods
                matchMethodCounts[result.method] = (matchMethodCounts[result.method] || 0) + 1;
            } else {
                stillUnmatchedCount++;
                stillUnmatchedFiles.push({
                    filename,
                    setCode,
                    cardNumber,
                    normalizedCardNumber: normalizeCardNumber(cardNumber),
                    reason: 'Still no matching card found after smart matching'
                });
            }
        } catch (error) {
            console.error(`❌ Error processing ${filename}:`, error.message);
            stillUnmatchedCount++;
            stillUnmatchedFiles.push({
                filename,
                setCode,
                cardNumber,
                reason: `Error: ${error.message}`
            });
        }
    }
    
    // Report results
    console.log('\n📊 SMART UPDATE RESULTS:');
    console.log('=' .repeat(60));
    console.log(`📁 Total unmatched files processed: ${processedCount}`);
    console.log(`✅ Newly matched and updated: ${matchedCount} cards`);
    console.log(`❌ Still unmatched: ${stillUnmatchedCount} files`);
    console.log(`📈 Success rate: ${((matchedCount / processedCount) * 100).toFixed(1)}%`);
    
    // Show match method breakdown
    console.log('\n🔍 Match Method Breakdown:');
    Object.entries(matchMethodCounts).forEach(([method, count]) => {
        console.log(`  ${method}: ${count} matches`);
    });
    
    // Show some examples of newly matched cards
    console.log('\n✅ Sample Newly Matched Cards:');
    newlyMatchedFiles.slice(0, 10).forEach(match => {
        console.log(`  ${match.filename} → ${match.cardName} (ID: ${match.cardId})`);
        console.log(`    Method: ${match.matchMethod}`);
        console.log(`    Set: ${match.setCode} → ${match.databaseSetName}`);
        console.log(`    Number: ${match.cardNumber} → ${match.databaseCardNumber}`);
    });
    
    if (newlyMatchedFiles.length > 10) {
        console.log(`  ... and ${newlyMatchedFiles.length - 10} more newly matched cards`);
    }
    
    // Show some examples of still unmatched files
    console.log('\n❌ Sample Still Unmatched Files:');
    stillUnmatchedFiles.slice(0, 10).forEach(unmatched => {
        console.log(`  ${unmatched.filename} - ${unmatched.reason}`);
    });
    
    if (stillUnmatchedFiles.length > 10) {
        console.log(`  ... and ${stillUnmatchedFiles.length - 10} more still unmatched files`);
    }
    
    // Save results
    console.log('\n💾 Saving results...');
    
    const smartUpdateReport = {
        summary: {
            totalUnmatchedFilesProcessed: processedCount,
            newlyMatched: matchedCount,
            stillUnmatched: stillUnmatchedCount,
            successRate: ((matchedCount / processedCount) * 100).toFixed(1) + '%'
        },
        matchMethodBreakdown: matchMethodCounts,
        newlyMatchedFiles: newlyMatchedFiles,
        stillUnmatchedFiles: stillUnmatchedFiles,
        translationMapSize: translationMap.size,
        analysisDate: new Date().toISOString()
    };
    
    fs.writeFileSync('smart_update_results.json', JSON.stringify(smartUpdateReport, null, 2));
    
    console.log('\n💾 Results saved to: smart_update_results.json');
    console.log('\n🎉 Smart update complete!');
    
    // Close database
    db.close();
}

// Run the smart update
processUnmatchedFiles().catch(error => {
    console.error('❌ Smart update failed:', error);
    process.exit(1);
});
