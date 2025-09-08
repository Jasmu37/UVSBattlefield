const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

console.log('🔍 Starting comprehensive unmatched files analysis...');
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

// Function to get all cards from database
function getAllCards(db) {
    return new Promise((resolve, reject) => {
        db.all('SELECT id, name, set_name, card_number, image_url FROM cards', (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

// Main analysis function
async function analyzeUnmatchedFiles() {
    console.log('📁 Reading scraped_images folder...');
    
    // Check if scraped_images folder exists
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    if (!fs.existsSync(scrapedImagesPath)) {
        console.error('❌ scraped_images folder not found!');
        return;
    }
    
    // Get all image files
    const allFiles = fs.readdirSync(scrapedImagesPath);
    const imageFiles = allFiles.filter(file => file.endsWith('.jpg'));
    console.log(`📁 Found ${imageFiles.length} image files in scraped_images folder`);
    
    // Connect to database
    console.log('🗄️  Connecting to database...');
    const db = new sqlite3.Database('cards.db');
    
    // Get all cards from database
    console.log('📋 Loading all cards from database...');
    const allCards = await getAllCards(db);
    console.log(`📋 Found ${allCards.length} cards in database`);
    
    // Create lookup maps for efficient searching
    console.log('🔍 Creating lookup maps...');
    
    // Map 1: set_name + card_number -> card
    const setNumberMap = new Map();
    // Map 2: card_number -> array of cards (for cards with same number in different sets)
    const numberMap = new Map();
    
    allCards.forEach(card => {
        const key = `${card.set_name}_${card.card_number}`;
        setNumberMap.set(key, card);
        
        if (!numberMap.has(card.card_number)) {
            numberMap.set(card.card_number, []);
        }
        numberMap.get(card.card_number).push(card);
    });
    
    console.log(`📊 Created ${setNumberMap.size} set+number mappings`);
    console.log(`📊 Created ${numberMap.size} number-only mappings`);
    
    // Analyze each image file
    console.log('\n🔄 Analyzing image files...');
    
    const unmatchedFiles = [];
    const matchedFiles = [];
    const parsingErrors = [];
    
    for (let i = 0; i < imageFiles.length; i++) {
        const filename = imageFiles[i];
        
        if (i % 1000 === 0) {
            console.log(`Processing ${i + 1} of ${imageFiles.length} files...`);
        }
        
        // Parse filename
        const parsed = parseScrapedFilename(filename);
        
        if (!parsed) {
            parsingErrors.push({
                filename,
                reason: 'Could not parse filename format'
            });
            continue;
        }
        
        const { setCode, cardNumber } = parsed;
        
        // Try to find matching card
        let matchedCard = null;
        let matchMethod = null;
        
        // Method 1: Try exact set + number match
        const setNumberKey = `${setCode}_${cardNumber}`;
        matchedCard = setNumberMap.get(setNumberKey);
        if (matchedCard) {
            matchMethod = 'exact_set_number';
        }
        
        // Method 2: Try partial set name match
        if (!matchedCard) {
            for (const [key, card] of setNumberMap) {
                if (key.includes(setCode) && key.endsWith(`_${cardNumber}`)) {
                    matchedCard = card;
                    matchMethod = 'partial_set_number';
                    break;
                }
            }
        }
        
        // Method 3: Try just by card number
        if (!matchedCard) {
            const cardsWithNumber = numberMap.get(cardNumber);
            if (cardsWithNumber && cardsWithNumber.length > 0) {
                matchedCard = cardsWithNumber[0]; // Take the first one
                matchMethod = 'number_only';
            }
        }
        
        if (matchedCard) {
            matchedFiles.push({
                filename,
                cardName: matchedCard.name,
                cardId: matchedCard.id,
                setCode,
                cardNumber,
                matchMethod,
                databaseSetName: matchedCard.set_name,
                databaseCardNumber: matchedCard.card_number
            });
        } else {
            unmatchedFiles.push({
                filename,
                setCode,
                cardNumber,
                reason: 'No matching card found in database',
                attemptedMatches: {
                    exactSetNumber: setNumberMap.has(setNumberKey),
                    partialSetMatches: Array.from(setNumberMap.keys()).filter(key => 
                        key.includes(setCode) && key.endsWith(`_${cardNumber}`)
                    ),
                    numberOnlyMatches: numberMap.get(cardNumber) || []
                }
            });
        }
    }
    
    // Generate detailed report
    console.log('\n📊 ANALYSIS RESULTS:');
    console.log('=' .repeat(60));
    console.log(`📁 Total image files: ${imageFiles.length}`);
    console.log(`✅ Successfully matched: ${matchedFiles.length}`);
    console.log(`❌ Unmatched files: ${unmatchedFiles.length}`);
    console.log(`⚠️  Parsing errors: ${parsingErrors.length}`);
    console.log(`📈 Success rate: ${((matchedFiles.length / imageFiles.length) * 100).toFixed(1)}%`);
    
    // Analyze match methods
    const matchMethodCounts = {};
    matchedFiles.forEach(match => {
        matchMethodCounts[match.matchMethod] = (matchMethodCounts[match.matchMethod] || 0) + 1;
    });
    
    console.log('\n🔍 Match Method Analysis:');
    Object.entries(matchMethodCounts).forEach(([method, count]) => {
        console.log(`  ${method}: ${count} matches`);
    });
    
    // Show sample unmatched files with detailed analysis
    console.log('\n❌ Sample Unmatched Files (with analysis):');
    unmatchedFiles.slice(0, 20).forEach(unmatched => {
        console.log(`\n  📁 ${unmatched.filename}`);
        console.log(`     Set Code: ${unmatched.setCode}`);
        console.log(`     Card Number: ${unmatched.cardNumber}`);
        console.log(`     Reason: ${unmatched.reason}`);
        
        if (unmatched.attemptedMatches) {
            console.log(`     Attempted Matches:`);
            console.log(`       - Exact set+number: ${unmatched.attemptedMatches.exactSetNumber ? 'Found' : 'Not found'}`);
            console.log(`       - Partial set matches: ${unmatched.attemptedMatches.partialSetMatches.length}`);
            console.log(`       - Number-only matches: ${unmatched.attemptedMatches.numberOnlyMatches.length}`);
            
            if (unmatched.attemptedMatches.numberOnlyMatches.length > 0) {
                console.log(`       - Available cards with same number:`);
                unmatched.attemptedMatches.numberOnlyMatches.slice(0, 3).forEach(card => {
                    console.log(`         * ${card.name} (${card.set_name})`);
                });
                if (unmatched.attemptedMatches.numberOnlyMatches.length > 3) {
                    console.log(`         ... and ${unmatched.attemptedMatches.numberOnlyMatches.length - 3} more`);
                }
            }
        }
    });
    
    if (unmatchedFiles.length > 20) {
        console.log(`\n  ... and ${unmatchedFiles.length - 20} more unmatched files`);
    }
    
    // Show parsing errors
    if (parsingErrors.length > 0) {
        console.log('\n⚠️  Files with Parsing Errors:');
        parsingErrors.slice(0, 10).forEach(error => {
            console.log(`  ${error.filename} - ${error.reason}`);
        });
        if (parsingErrors.length > 10) {
            console.log(`  ... and ${parsingErrors.length - 10} more parsing errors`);
        }
    }
    
    // Save detailed results
    console.log('\n💾 Saving detailed analysis...');
    
    const analysisReport = {
        summary: {
            totalImageFiles: imageFiles.length,
            successfullyMatched: matchedFiles.length,
            unmatchedFiles: unmatchedFiles.length,
            parsingErrors: parsingErrors.length,
            successRate: ((matchedFiles.length / imageFiles.length) * 100).toFixed(1) + '%'
        },
        matchMethodBreakdown: matchMethodCounts,
        unmatchedFiles: unmatchedFiles,
        parsingErrors: parsingErrors,
        sampleMatchedFiles: matchedFiles.slice(0, 50), // Save first 50 for reference
        analysisDate: new Date().toISOString()
    };
    
    fs.writeFileSync('scraped_unmatched_files.json', JSON.stringify(analysisReport, null, 2));
    
    console.log('\n💾 Analysis saved to: scraped_unmatched_files.json');
    console.log('\n🎉 Analysis complete!');
    
    // Close database
    db.close();
}

// Run the analysis
analyzeUnmatchedFiles().catch(error => {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
});
