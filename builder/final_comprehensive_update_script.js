const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🚀 FINAL COMPREHENSIVE UPDATE SCRIPT - Complete Translation Map + Smart Logic');
console.log('=' .repeat(80));

// Fixed normalization function that handles card numbers properly
function normalizeText(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') // Remove all special characters and spaces
        .trim();
}

// Special function for normalizing card numbers (convert to integers)
function normalizeCardNumber(cardNumber) {
    if (!cardNumber) return '';
    const parsed = parseInt(cardNumber);
    return isNaN(parsed) ? cardNumber : parsed.toString();
}

// COMPLETE TRANSLATION MAP with one-to-many support
const setCodeMap = {
    // Standard one-to-one mappings
    '4pointpromo': ['4 Points Promos'],
    'aot02': ['Attack on Titan: Battle for Humanity'],
    'battleforpower': ['Mega Man: Battle for Power'],
    'capcomleaguekit': ['Capcom League Kit'],
    'cr02': ['Critical Role: Heroes of Exandria'],
    'cuttingedge': ['SNK: The Cutting Edge'],
    'darkpath': ['Street Fighter: The Dark Path'],
    'deadlyground': ['Street Fighter: Deadly Ground'],
    'domination': ['Street Fighter: Domination'],
    'fightfor': ['Street Fighter: Fight For The Future'],
    'flamesoffame': ['SNK: Flames of Fame'],
    'flashofblades': ['SoulCalibur 3: Flash of the Blades'],
    'fng': ['SNK: Fortune and Glory'],
    'highercalibur': ['SoulCalibur 3: Higher Calibur'],
    'indines': ['World of Indines'],
    'kingoffighters': ['SNK: The King of Fighers 2006'],
    'kofxiii': ['The King of Fighters 13'],
    'legacypromo': ['Legacy promos'],
    'megaman': ['Mega Man'],
    'mha01': ['My Hero Academia'],
    'mha02': ['Crimson Rampage'],
    'mha03': ['Heroes Clash'],
    'mha04': ['League of Villains'],
    'mha05': ['Undaunted Raid'],
    'mha06': ['Jet Burn'],
    'mhademo': ['My Hero Academia Demo'],
    'mortalkombat': ['Mortal Kombat'],
    'neomax': ['The King of Fighters 13: NeoMax'],
    'penny': ['Penny Arcade'],
    'platinum': ['Platinum'],
    'redhorizon': ['Red Horizon'],
    'riseofmasters': ['Mega Man: Rise of the Masters'],
    'rot': ['The King of Fighters 13: Ruler of Time'],
    'ryuvsakuma': ['Street Fighter: Ryu vs Akuma'],
    'snk': ['SNK'],
    'soularena': ['SoulCalibur 3: Soul Arena'],
    'soulcalibur3': ['SoulCalibur 3'],
    'streetfighter': ['Street Fighter'],
    'tmnt01': ['Teenage Mutant Ninja Turtles'],
    'tov': ['Red Horizon: Tides of Vengeance'],
    'warhammer': ['Warhammer Online: Age of Reckoning'],
    'warriorsdream': ['Street Fighter: Warrior\'s Dream'],
    'yyh': ['Yu Yu Hakusho'],
    'yyhdt': ['Yu Yu Hakusho: Dark Tournament'],
    
    // One-to-many mappings with priority order
    'darkstalkerstin': ['Darkstalkers: The Night Warriors', 'Darkstalkers', 'Darkstalkers: Realm of Midnight'],
    'darkstalkers': ['Darkstalkers', 'Darkstalkers: Realm of Midnight', 'Darkstalkers (2007)'],
    'warriorsofthenight': ['Darkstalkers: Warriors of the night', 'Darkstalkers', 'Darkstalkers: Realm of Midnight'],
    'realmofmidnight': ['Darkstalkers: Realm of Midnight', 'Darkstalkers', 'Darkstalkers (2007)']
};

async function finalComprehensiveUpdate() {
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
        const normalizedCardNumber = normalizeCardNumber(card.card_number);
        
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
            const normalizedCardNumber = normalizeCardNumber(cardNumber);
            const normalizedCardName = cardName ? normalizeText(cardName) : null;
            
            // Try to find matching cards using different strategies
            let matchingCards = [];
            
            // Strategy 1: Try direct set code translation with priority order
            const translatedSetNames = setCodeMap[setCode] || setCodeMap[normalizedSetCode];
            if (translatedSetNames) {
                // Try each translated set name in priority order
                for (const translatedSetName of translatedSetNames) {
                    const normalizedTranslatedSet = normalizeText(translatedSetName);
                    
                    // Try set_number match
                    const setNumberKey = `${normalizedTranslatedSet}_${normalizedCardNumber}`;
                    if (normalizedCardMap.has(setNumberKey)) {
                        matchingCards = matchingCards.concat(normalizedCardMap.get(setNumberKey));
                    }
                    
                    // Try name_set_number match (if we have a card name)
                    if (normalizedCardName) {
                        const nameSetNumberKey = `${normalizedCardName}_${normalizedTranslatedSet}_${normalizedCardNumber}`;
                        if (normalizedCardMap.has(nameSetNumberKey)) {
                            matchingCards = matchingCards.concat(normalizedCardMap.get(nameSetNumberKey));
                        }
                    }
                    
                    // If we found matches, break (priority order)
                    if (matchingCards.length > 0) break;
                }
            }
            
            // Strategy 2: Try original set code patterns if no translation worked
            if (matchingCards.length === 0) {
                const setNumberKey = `${normalizedSetCode}_${normalizedCardNumber}`;
                if (normalizedCardMap.has(setNumberKey)) {
                    matchingCards = matchingCards.concat(normalizedCardMap.get(setNumberKey));
                }
                
                if (normalizedCardName) {
                    const nameSetNumberKey = `${normalizedCardName}_${normalizedSetCode}_${normalizedCardNumber}`;
                    if (normalizedCardMap.has(nameSetNumberKey)) {
                        matchingCards = matchingCards.concat(normalizedCardMap.get(nameSetNumberKey));
                    }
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
                // Prefer exact set name matches from our translation map
                const exactSetMatches = matchingCards.filter(card => {
                    const normalizedCardSet = normalizeText(card.set_name);
                    return translatedSetNames && translatedSetNames.some(translatedSet => 
                        normalizedCardSet === normalizeText(translatedSet)
                    );
                });
                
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
    
    fs.writeFileSync('final_comprehensive_results.json', JSON.stringify(resultsData, null, 2));
    
    // Print summary
    console.log('\n🎉 FINAL COMPREHENSIVE UPDATE COMPLETE!');
    console.log('=' .repeat(80));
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
    
    console.log(`\n📄 Detailed results saved to: final_comprehensive_results.json`);
    
    // Show some sample matches
    if (results.matched.length > 0) {
        console.log(`\n🔍 Sample matches:`);
        results.matched.slice(0, 5).forEach(match => {
            console.log(`  ${match.filename} → ${match.cardName} (${match.setName})`);
        });
    }
    
    // Show unmatched files for debugging
    if (results.unmatched.length > 0) {
        console.log(`\n❌ Sample unmatched files:`);
        results.unmatched.slice(0, 10).forEach(unmatched => {
            console.log(`  ${unmatched.filename}: ${unmatched.reason}`);
        });
        
        if (results.unmatched.length > 10) {
            console.log(`  ... and ${results.unmatched.length - 10} more`);
        }
    }
}

finalComprehensiveUpdate().catch(error => {
    console.error('❌ Final comprehensive update failed:', error);
    process.exit(1);
});
