const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🚀 Definitive Update Script - Normalized Matching');
console.log('=' .repeat(60));

// Normalization function that handles all formatting differences
function normalizeText(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') // Remove all special characters and spaces
        .trim();
}

// Enhanced set code translation map
const setCodeMap = {
    // Standard translations
    '4pointpromo': '4 Points Promos',
    'aot02': 'Attack on Titan 2',
    'battleforpower': 'Battle for Power',
    'capcomleaguekit': 'Capcom League Kit',
    'cr02': 'Critical Role 2',
    'cuttingedge': 'Cutting Edge',
    'darkpath': 'Dark Path',
    'darkstalkerstin': 'Darkstalkers: The Night Warriors',
    'darkstalkers': 'Darkstalkers',
    'deadlyground': 'Deadly Ground',
    'domination': 'Domination',
    'fightfor': 'Fight for the Future',
    'flamesoffame': 'Flames of Fame',
    'flashofblades': 'Flash of Blades',
    'highercalibur': 'Higher Calibur',
    'kingoffighters': 'King of Fighters',
    'legacypromo': 'Legacy Promos',
    'megaman': 'Mega Man',
    'mha01': 'My Hero Academia 1',
    'mha06': 'My Hero Academia 6',
    'mhademo': 'My Hero Academia Demo',
    'mortalkombat': 'Mortal Kombat',
    'neomax': 'Neo Max',
    'platinum': 'Platinum',
    'redhorizon': 'Red Horizon',
    'realmofmidnight': 'Realm of Midnight',
    'rot': 'Rise of the Teenage Mutant Ninja Turtles',
    'ryuvsakuma': 'Ryu vs Akuma',
    'snk': 'SNK',
    'soulcalibur3': 'Soul Calibur 3',
    'streetfighter': 'Street Fighter',
    'tmnt': 'Teenage Mutant Ninja Turtles',
    'tov': 'Tales of Vesperia',
    'warriorsdream': 'Warrior\'s Dream',
    'warriorsofthenight': 'Warriors of the Night',
    'yyh': 'Yu Yu Hakusho',
    'yyhdt': 'Yu Yu Hakusho: Dark Tournament',
    
    // Additional variations
    'sf': 'Street Fighter',
    'kof': 'King of Fighters',
    'kofxiii': 'King of Fighters XIII',
    'sc': 'Soul Calibur',
    'ds': 'Darkstalkers',
    'mk': 'Mortal Kombat',
    'mha': 'My Hero Academia',
    'aot': 'Attack on Titan',
    'cr': 'Critical Role'
};

async function definitiveUpdate() {
    const db = new sqlite3.Database('cards.db');
    
    // Get all image files
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    const imageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    
    console.log(`📁 Found ${imageFiles.length} image files to process`);
    
    // Get all cards that don't have scraped_images URLs
    const unmatchedCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE image_url IS NULL OR image_url NOT LIKE '/scraped_images/%'
            ORDER BY set_name, card_number
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`📋 Found ${unmatchedCards.length} cards without scraped_images URLs`);
    
    // Create a map of normalized card data for fast lookup
    const normalizedCardMap = new Map();
    
    unmatchedCards.forEach(card => {
        const normalizedSet = normalizeText(card.set_name);
        const normalizedName = normalizeText(card.name);
        const normalizedCardNumber = normalizeText(card.card_number);
        
        // Create multiple keys for different matching strategies
        const keys = [
            `${normalizedSet}_${normalizedCardNumber}`,
            `${normalizedName}_${normalizedSet}_${normalizedCardNumber}`,
            `${normalizedSet}_${normalizedName}_${normalizedCardNumber}`
        ];
        
        keys.forEach(key => {
            if (!normalizedCardMap.has(key)) {
                normalizedCardMap.set(key, []);
            }
            normalizedCardMap.get(key).push(card);
        });
    });
    
    console.log(`🗂️  Created normalized lookup map with ${normalizedCardMap.size} keys`);
    
    // Process each image file
    let newlyMatched = 0;
    let totalProcessed = 0;
    const results = {
        matched: [],
        unmatched: [],
        errors: []
    };
    
    console.log('\n🔄 Processing image files...');
    
    for (const imageFile of imageFiles) {
        totalProcessed++;
        
        if (totalProcessed % 1000 === 0) {
            console.log(`  Processed ${totalProcessed}/${imageFiles.length} files...`);
        }
        
        try {
            // Parse the image filename
            const filenameWithoutExt = imageFile.replace('.jpg', '');
            
            // Try different parsing strategies
            let setCode = null;
            let cardNumber = null;
            let cardName = null;
            
            // Strategy 1: Look for set code and card number pattern
            const setNumberMatch = filenameWithoutExt.match(/^([a-z0-9]+)_(\d+)$/);
            if (setNumberMatch) {
                setCode = setNumberMatch[1];
                cardNumber = setNumberMatch[2];
            }
            
            // Strategy 2: Look for name_set_number pattern
            const nameSetNumberMatch = filenameWithoutExt.match(/^(.+)_([a-z0-9]+)_(\d+)$/);
            if (nameSetNumberMatch) {
                cardName = nameSetNumberMatch[1];
                setCode = nameSetNumberMatch[2];
                cardNumber = nameSetNumberMatch[3];
            }
            
            // Strategy 3: Look for set_name_number pattern
            const setNameNumberMatch = filenameWithoutExt.match(/^([a-z0-9]+)_(.+)_(\d+)$/);
            if (setNameNumberMatch) {
                setCode = setNameNumberMatch[1];
                cardName = setNameNumberMatch[2];
                cardNumber = setNameNumberMatch[3];
            }
            
            if (!setCode || !cardNumber) {
                results.unmatched.push({
                    filename: imageFile,
                    reason: 'Could not parse set code or card number'
                });
                continue;
            }
            
            // Normalize the parsed data
            const normalizedSetCode = normalizeText(setCode);
            const normalizedCardNumber = normalizeText(cardNumber);
            const normalizedCardName = cardName ? normalizeText(cardName) : null;
            
            // Try to find matching cards using different strategies
            let matchingCards = [];
            
            // Strategy 1: set_number
            const setNumberKey = `${normalizedSetCode}_${normalizedCardNumber}`;
            if (normalizedCardMap.has(setNumberKey)) {
                matchingCards = matchingCards.concat(normalizedCardMap.get(setNumberKey));
            }
            
            // Strategy 2: name_set_number (if we have a card name)
            if (normalizedCardName) {
                const nameSetNumberKey = `${normalizedCardName}_${normalizedSetCode}_${normalizedCardNumber}`;
                if (normalizedCardMap.has(nameSetNumberKey)) {
                    matchingCards = matchingCards.concat(normalizedCardMap.get(nameSetNumberKey));
                }
            }
            
            // Strategy 3: Try to find by set name translation
            const translatedSetName = setCodeMap[setCode] || setCodeMap[normalizedSetCode];
            if (translatedSetName) {
                const normalizedTranslatedSet = normalizeText(translatedSetName);
                const translatedKey = `${normalizedTranslatedSet}_${normalizedCardNumber}`;
                if (normalizedCardMap.has(translatedKey)) {
                    matchingCards = matchingCards.concat(normalizedCardMap.get(translatedKey));
                }
            }
            
            // Remove duplicates
            matchingCards = matchingCards.filter((card, index, self) => 
                index === self.findIndex(c => c.id === card.id)
            );
            
            if (matchingCards.length === 0) {
                results.unmatched.push({
                    filename: imageFile,
                    reason: 'No matching card found',
                    parsed: { setCode, cardNumber, cardName }
                });
                continue;
            }
            
            // If multiple matches, try to find the best one
            let bestMatch = matchingCards[0];
            
            if (matchingCards.length > 1) {
                // Prefer exact set name matches
                const exactSetMatches = matchingCards.filter(card => 
                    normalizeText(card.set_name) === normalizedSetCode ||
                    normalizeText(card.set_name) === normalizeText(translatedSetName || '')
                );
                
                if (exactSetMatches.length > 0) {
                    bestMatch = exactSetMatches[0];
                }
            }
            
            // Update the database
            const newImageUrl = `/scraped_images/${imageFile}`;
            
            await new Promise((resolve, reject) => {
                db.run(`
                    UPDATE cards 
                    SET image_url = ? 
                    WHERE id = ?
                `, [newImageUrl, bestMatch.id], function(err) {
                    if (err) reject(err);
                    else resolve();
                });
            });
            
            newlyMatched++;
            results.matched.push({
                filename: imageFile,
                cardId: bestMatch.id,
                cardName: bestMatch.name,
                setName: bestMatch.set_name,
                cardNumber: bestMatch.card_number,
                newImageUrl: newImageUrl
            });
            
        } catch (error) {
            results.errors.push({
                filename: imageFile,
                error: error.message
            });
        }
    }
    
    // Get final statistics
    const finalStats = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards WHERE image_url LIKE "/scraped_images/%"', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    db.close();
    
    // Save results
    const resultsData = {
        summary: {
            totalImageFiles: imageFiles.length,
            totalUnmatchedCards: unmatchedCards.length,
            newlyMatched: newlyMatched,
            successRate: ((newlyMatched / imageFiles.length) * 100).toFixed(1),
            finalScrapedImagesCount: finalStats
        },
        results: results
    };
    
    fs.writeFileSync('definitive_update_results.json', JSON.stringify(resultsData, null, 2));
    
    // Print summary
    console.log('\n🎉 DEFINITIVE UPDATE COMPLETE!');
    console.log('=' .repeat(60));
    console.log(`📊 SUMMARY:`);
    console.log(`  Total image files processed: ${imageFiles.length}`);
    console.log(`  Total unmatched cards: ${unmatchedCards.length}`);
    console.log(`  Newly matched: ${newlyMatched}`);
    console.log(`  Success rate: ${resultsData.summary.successRate}%`);
    console.log(`  Final cards with scraped_images URLs: ${finalStats}`);
    console.log(`  Errors: ${results.errors.length}`);
    console.log(`  Still unmatched: ${results.unmatched.length}`);
    
    if (newlyMatched > 0) {
        console.log(`\n✅ SUCCESS: Updated ${newlyMatched} cards with local image URLs!`);
    }
    
    if (results.errors.length > 0) {
        console.log(`\n⚠️  WARNING: ${results.errors.length} errors occurred during processing`);
    }
    
    console.log(`\n📄 Detailed results saved to: definitive_update_results.json`);
}

definitiveUpdate().catch(error => {
    console.error('❌ Definitive update failed:', error);
    process.exit(1);
});
