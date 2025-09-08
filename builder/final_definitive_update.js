const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🚀 FINAL Definitive Update Script - Fixed Number Normalization');
console.log('=' .repeat(70));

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

// Comprehensive set code translation map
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
    
    // Additional variations and abbreviations
    'sf': 'Street Fighter',
    'sfa': 'Street Fighter Alpha',
    'sfa2': 'Street Fighter Alpha 2',
    'sfa3': 'Street Fighter Alpha 3',
    'sf2': 'Street Fighter 2',
    'sf3': 'Street Fighter 3',
    'kof': 'King of Fighters',
    'kofxiii': 'King of Fighters XIII',
    'kofxiv': 'King of Fighters XIV',
    'sc': 'Soul Calibur',
    'sc2': 'Soul Calibur 2',
    'sc3': 'Soul Calibur 3',
    'ds': 'Darkstalkers',
    'mk': 'Mortal Kombat',
    'mkx': 'Mortal Kombat X',
    'mk11': 'Mortal Kombat 11',
    'mha': 'My Hero Academia',
    'aot': 'Attack on Titan',
    'cr': 'Critical Role',
    'yyh': 'Yu Yu Hakusho',
    'yyhdt': 'Yu Yu Hakusho: Dark Tournament',
    'tmnt': 'Teenage Mutant Ninja Turtles',
    'rot': 'Rise of the Teenage Mutant Ninja Turtles',
    'megaman': 'Mega Man',
    'mm': 'Mega Man',
    'mmx': 'Mega Man X',
    'mmz': 'Mega Man Zero',
    'mmbn': 'Mega Man Battle Network',
    'mmbn1': 'Mega Man Battle Network 1',
    'mmbn2': 'Mega Man Battle Network 2',
    'mmbn3': 'Mega Man Battle Network 3',
    'mmbn4': 'Mega Man Battle Network 4',
    'mmbn5': 'Mega Man Battle Network 5',
    'mmbn6': 'Mega Man Battle Network 6',
    'mmbn7': 'Mega Man Battle Network 7',
    'mmbn8': 'Mega Man Battle Network 8',
    'mmbn9': 'Mega Man Battle Network 9',
    'mmbn10': 'Mega Man Battle Network 10',
    'mmbn11': 'Mega Man Battle Network 11',
    'mmbn12': 'Mega Man Battle Network 12',
    'mmbn13': 'Mega Man Battle Network 13',
    'mmbn14': 'Mega Man Battle Network 14',
    'mmbn15': 'Mega Man Battle Network 15',
    'mmbn16': 'Mega Man Battle Network 16',
    'mmbn17': 'Mega Man Battle Network 17',
    'mmbn18': 'Mega Man Battle Network 18',
    'mmbn19': 'Mega Man Battle Network 19',
    'mmbn20': 'Mega Man Battle Network 20',
    'mmbn21': 'Mega Man Battle Network 21',
    'mmbn22': 'Mega Man Battle Network 22',
    'mmbn23': 'Mega Man Battle Network 23',
    'mmbn24': 'Mega Man Battle Network 24',
    'mmbn25': 'Mega Man Battle Network 25',
    'mmbn26': 'Mega Man Battle Network 26',
    'mmbn27': 'Mega Man Battle Network 27',
    'mmbn28': 'Mega Man Battle Network 28',
    'mmbn29': 'Mega Man Battle Network 29',
    'mmbn30': 'Mega Man Battle Network 30',
    'mmbn31': 'Mega Man Battle Network 31',
    'mmbn32': 'Mega Man Battle Network 32',
    'mmbn33': 'Mega Man Battle Network 33',
    'mmbn34': 'Mega Man Battle Network 34',
    'mmbn35': 'Mega Man Battle Network 35',
    'mmbn36': 'Mega Man Battle Network 36',
    'mmbn37': 'Mega Man Battle Network 37',
    'mmbn38': 'Mega Man Battle Network 38',
    'mmbn39': 'Mega Man Battle Network 39',
    'mmbn40': 'Mega Man Battle Network 40',
    'mmbn41': 'Mega Man Battle Network 41',
    'mmbn42': 'Mega Man Battle Network 42',
    'mmbn43': 'Mega Man Battle Network 43',
    'mmbn44': 'Mega Man Battle Network 44',
    'mmbn45': 'Mega Man Battle Network 45',
    'mmbn46': 'Mega Man Battle Network 46',
    'mmbn47': 'Mega Man Battle Network 47',
    'mmbn48': 'Mega Man Battle Network 48',
    'mmbn49': 'Mega Man Battle Network 49',
    'mmbn50': 'Mega Man Battle Network 50',
    'mmbn51': 'Mega Man Battle Network 51',
    'mmbn52': 'Mega Man Battle Network 52',
    'mmbn53': 'Mega Man Battle Network 53',
    'mmbn54': 'Mega Man Battle Network 54',
    'mmbn55': 'Mega Man Battle Network 55',
    'mmbn56': 'Mega Man Battle Network 56',
    'mmbn57': 'Mega Man Battle Network 57',
    'mmbn58': 'Mega Man Battle Network 58',
    'mmbn59': 'Mega Man Battle Network 59',
    'mmbn60': 'Mega Man Battle Network 60',
    'mmbn61': 'Mega Man Battle Network 61',
    'mmbn62': 'Mega Man Battle Network 62',
    'mmbn63': 'Mega Man Battle Network 63',
    'mmbn64': 'Mega Man Battle Network 64',
    'mmbn65': 'Mega Man Battle Network 65',
    'mmbn66': 'Mega Man Battle Network 66',
    'mmbn67': 'Mega Man Battle Network 67',
    'mmbn68': 'Mega Man Battle Network 68',
    'mmbn69': 'Mega Man Battle Network 69',
    'mmbn70': 'Mega Man Battle Network 70',
    'mmbn71': 'Mega Man Battle Network 71',
    'mmbn72': 'Mega Man Battle Network 72',
    'mmbn73': 'Mega Man Battle Network 73',
    'mmbn74': 'Mega Man Battle Network 74',
    'mmbn75': 'Mega Man Battle Network 75',
    'mmbn76': 'Mega Man Battle Network 76',
    'mmbn77': 'Mega Man Battle Network 77',
    'mmbn78': 'Mega Man Battle Network 78',
    'mmbn79': 'Mega Man Battle Network 79',
    'mmbn80': 'Mega Man Battle Network 80',
    'mmbn81': 'Mega Man Battle Network 81',
    'mmbn82': 'Mega Man Battle Network 82',
    'mmbn83': 'Mega Man Battle Network 83',
    'mmbn84': 'Mega Man Battle Network 84',
    'mmbn85': 'Mega Man Battle Network 85',
    'mmbn86': 'Mega Man Battle Network 86',
    'mmbn87': 'Mega Man Battle Network 87',
    'mmbn88': 'Mega Man Battle Network 88',
    'mmbn89': 'Mega Man Battle Network 89',
    'mmbn90': 'Mega Man Battle Network 90',
    'mmbn91': 'Mega Man Battle Network 91',
    'mmbn92': 'Mega Man Battle Network 92',
    'mmbn93': 'Mega Man Battle Network 93',
    'mmbn94': 'Mega Man Battle Network 94',
    'mmbn95': 'Mega Man Battle Network 95',
    'mmbn96': 'Mega Man Battle Network 96',
    'mmbn97': 'Mega Man Battle Network 97',
    'mmbn98': 'Mega Man Battle Network 98',
    'mmbn99': 'Mega Man Battle Network 99',
    'mmbn100': 'Mega Man Battle Network 100'
};

async function finalDefinitiveUpdate() {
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
        const normalizedCardNumber = normalizeCardNumber(card.card_number); // FIXED: Use proper number normalization
        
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
            const normalizedCardNumber = normalizeCardNumber(cardNumber); // FIXED: Use proper number normalization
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
    
    fs.writeFileSync('final_definitive_results.json', JSON.stringify(resultsData, null, 2));
    
    // Print summary
    console.log('\n🎉 FINAL DEFINITIVE UPDATE COMPLETE!');
    console.log('=' .repeat(70));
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
    
    console.log(`\n📄 Detailed results saved to: final_definitive_results.json`);
    
    // Show some sample matches
    if (results.matched.length > 0) {
        console.log(`\n🔍 Sample matches:`);
        results.matched.slice(0, 5).forEach(match => {
            console.log(`  ${match.filename} → ${match.cardName} (${match.setName})`);
        });
    }
}

finalDefinitiveUpdate().catch(error => {
    console.error('❌ Final definitive update failed:', error);
    process.exit(1);
});
