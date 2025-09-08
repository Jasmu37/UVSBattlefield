const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🚀 ULTIMATE DATABASE UPDATE SCRIPT');
console.log('=' .repeat(60));

// Complete and definitive translation map
const setCodeMap = {
    // Champion Promos
    'championpromos1': 'Champion Promos 1',
    'championpromos2': 'Champion Promos 2',
    'championpromos3': 'Champion Promos 3',
    'championpromos4': 'Champion Promos 4',
    'championpromos5': 'Champion Promos 5',
    
    // Points Promos
    '4pointpromo': '4 Points Promos',
    '5pointpromo': '5 Points Promos',
    '6pointpromo': '6 Points Promos',
    
    // Attack on Titan
    'aot01': 'Attack on Titan: Origins of Power',
    'aot02': 'Attack on Titan: Battle for Humanity',
    'aot03': 'Attack on Titan: Apocalypse',
    
    // Mega Man
    'battleforpower': 'Mega Man: Battle for Power',
    'megaman': 'Mega Man',
    'riseofmasters': 'Mega Man: Rise of the Masters',
    
    // Cowboy Bebop
    'bebop': 'Cowboy Bebop',
    'cb02': 'Challenger: Cowboy Bebop',
    
    // SoulCalibur
    'bladesoffury': 'SoulCalibur 3: Blades of Fury',
    'flashofblades': 'SoulCalibur 3: Flash of the Blades',
    'highercalibur': 'SoulCalibur 3: Higher Calibur',
    'libra': 'SoulCalibur 6: Libra of Souls',
    'scqos': 'SoulCalibur 4: Quest of Souls',
    'sctos': 'SoulCalibur 4: Tower of Souls',
    'siegfriedvssophitia': 'SoulCalibur 3: Siegfried vs Sophitia',
    'soularena': 'SoulCalibur 3: Soul Arena',
    'soulcalibur3': 'SoulCalibur 3',
    'soulcalibur6': 'SoulCalibur 6',
    'taleofswords': 'SoulCalibur 3: A Tale of Swords & Souls',
    
    // Red Horizon
    'bloodomen': 'Red Horizon: Blood Omen',
    'redhorizon': 'Red Horizon',
    'rhid01': 'Red Horizon Intro Deck',
    'tov': 'Red Horizon: Tides of Vengeance',
    
    // Capcom League
    'capcomleaguekit': 'Capcom League Kit',
    
    // Godzilla/Mothra
    'cha03gmm': 'Challenger: Godzilla and Mothra',
    'cha03krm': 'Challenger: King Ghidorah and Rodan',
    
    // Critical Role
    'cr02': 'Critical Role: Heroes of Exandria',
    'crmn': 'Challenger: Critical Role Mighty Nein',
    'crvm': 'Challenger: Critical Role Vox Machina',
    
    // SNK
    'cuttingedge': 'SNK: The Cutting Edge',
    'flamesoffame': 'SNK: Flames of Fame',
    'fng': 'SNK: Fortune and Glory',
    'kingoffighters': 'SNK: The King of Fighers 2006',
    'kofxiii': 'The King of Fighters 13',
    'neomax': 'The King of Fighters 13: NeoMax',
    'rot': 'The King of Fighters 13: Ruler of Time',
    'snk': 'SNK',
    
    // Street Fighter
    'darkpath': 'Street Fighter: The Dark Path',
    'deadlyground': 'Street Fighter: Deadly Ground',
    'domination': 'Street Fighter: Domination',
    'extremerivals': 'Street Fighter: Extreme Rivals',
    'fightfor': 'Street Fighter: Fight For The Future',
    'nextlevel': 'Street Fighter: The Next Level',
    'ryuvsakuma': 'Street Fighter: Ryu vs Akuma',
    'sf5': 'Street Fighter',
    'sf60x': 'Challenger: Street Fighter 6',
    'sfvdarkstalkers': 'Street Fighter Vs. Darkstalkers',
    'sfvdarkstarlkers2018': 'Street Fighter vs. Darkstalkers Promo',
    'streetfighter': 'Street Fighter',
    'warriorsdream': 'Street Fighter: Warrior\'s Dream',
    'worldwarriors': 'Street Fighter: World Warriors',
    
    // Darkstalkers
    'darkstalkers': 'Darkstalkers',
    'darkstalkerstin': 'Darkstalkers: Realm of Midnight',
    'realmofmidnight': 'Darkstalkers: Realm of Midnight',
    'warriorsofthenight': 'Darkstalkers: Warriors of the night',
    
    // DLC and Promos
    'dlc2020': 'DLC 2020',
    'grimmpromo': 'Grimm in Wonderland Promos',
    'legacypromo': 'Legacy promos',
    'promo2020': 'Promo 2020',
    'promo2022': 'Promo 2022',
    'promo2023': 'Promo 2023',
    'promo2024': 'Promo 2024',
    'promo2025': 'Promo 2025',
    'ptcpromos': 'PTC Promos',
    'unmarkedpromo': 'Unmarked Promos',
    
    // World of Indines
    'indines': 'World of Indines',
    
    // My Hero Academia
    'mha01': 'My Hero Academia',
    'mha02': 'Crimson Rampage',
    'mha03': 'Heroes Clash',
    'mha04': 'League of Villains',
    'mha05': 'Undaunted Raid',
    'mha06': 'Jet Burn',
    'mha07': 'Girl Power',
    'mha08': 'Challenger: My Hero Academia Dark Hero Arc',
    'mhademo': 'My Hero Academia Demo',
    
    // Mortal Kombat
    'mortalkombat': 'Mortal Kombat',
    
    // Penny Arcade
    'penny': 'Penny Arcade',
    
    // Platinum
    'platinum': 'Platinum',
    
    // Seventh Cross
    '7thcross': 'Seventh Cross',
    
    // ShadoWar
    'shadowar': 'ShadoWar',
    
    // Solo Leveling
    'sl01': 'Challenger: Solo Leveling',
    
    // Star Trek
    'stk0x': 'Challenger: Star Trek Lower Decks',
    
    // Tekken
    'tekken6': 'Tekken 6',
    'tk801': 'Tekken 8 Clash',
    
    // Teenage Mutant Ninja Turtles
    'tmnt01': 'Teenage Mutant Ninja Turtles',
    
    // Trigun Stampede
    'ts01': 'Challenger: Trigun Stampede',
    
    // Yu Yu Hakusho
    'yyh': 'Yu Yu Hakusho',
    'yyhdt': 'Yu Yu Hakusho: Dark Tournament'
};

// Normalization functions
function normalizeText(text) {
    if (!text) return '';
    return text.toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .trim();
}

function normalizeCardNumber(number) {
    if (!number) return '';
    return parseInt(number).toString();
}

// Function to parse filename and extract set code and card number
function parseFilename(filename) {
    const nameWithoutExt = filename.replace(/\.(jpg|png|jpeg)$/i, '');
    
    // Multiple parsing strategies
    const strategies = [
        // Strategy 1: {set}_{number}.jpg (e.g., tmnt01_001.jpg)
        /^([a-zA-Z0-9]+)_(\d+)$/,
        // Strategy 2: {name}_{set}_{number}.jpg (e.g., _Alex__4pointpromo_066.jpg)
        /^(.+)_([a-zA-Z0-9]+)_(\d+)$/,
        // Strategy 3: {set}_{name}_{number}.jpg (e.g., streetfighter_ryu_001.jpg)
        /^([a-zA-Z0-9]+)_(.+)_(\d+)$/,
        // Strategy 4: {binary}_{set}_{number}.jpg (e.g., 1010_streetfighter_001.jpg)
        /^([01]+)_([a-zA-Z0-9]+)_(\d+)$/,
        // Strategy 5: Just look for any number at the end
        /^(.+?)(\d+)$/
    ];
    
    for (let i = 0; i < strategies.length; i++) {
        const match = nameWithoutExt.match(strategies[i]);
        if (match) {
            if (i === 0) {
                return { setCode: match[1], cardNumber: match[2] };
            } else if (i === 1) {
                return { setCode: match[2], cardNumber: match[3] };
            } else if (i === 2) {
                return { setCode: match[1], cardNumber: match[3] };
            } else if (i === 3) {
                return { setCode: match[2], cardNumber: match[3] };
            } else if (i === 4) {
                const prefix = match[1].replace(/_/g, '').trim();
                if (prefix.length > 0) {
                    return { setCode: prefix, cardNumber: match[2] };
                }
            }
        }
    }
    
    return { setCode: nameWithoutExt, cardNumber: '' };
}

// Main function to update database
async function ultimateDatabaseUpdate() {
    const db = new sqlite3.Database('cards.db');
    
    try {
        console.log('🔍 Starting ultimate database update...');
        
        // Get all subfolders in scraped_images
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        const subfolders = fs.readdirSync(scrapedImagesPath).filter(item => {
            const itemPath = path.join(scrapedImagesPath, item);
            return fs.statSync(itemPath).isDirectory();
        });
        
        console.log(`📁 Found ${subfolders.length} set folders in scraped_images`);
        
        const results = {
            totalFolders: subfolders.length,
            processedFolders: 0,
            totalFilesProcessed: 0,
            totalMatchesFound: 0,
            totalUpdatesMade: 0,
            totalErrors: 0,
            folderResults: [],
            unmatchedFiles: [],
            analysisDate: new Date().toISOString()
        };
        
        // Process each folder
        for (let i = 0; i < subfolders.length; i++) {
            const folderName = subfolders[i];
            console.log(`\n📂 Processing: ${folderName} (${i + 1}/${subfolders.length})`);
            
            const folderPath = path.join(scrapedImagesPath, folderName);
            const imageFiles = fs.readdirSync(folderPath).filter(item => 
                /\.(jpg|png|jpeg)$/i.test(item)
            );
            
            console.log(`   📄 Found ${imageFiles.length} image files`);
            
            // Get database set name from translation map
            const databaseSetName = setCodeMap[folderName];
            
            if (!databaseSetName) {
                console.log(`   ⚠️  No translation found for ${folderName}, skipping...`);
                results.folderResults.push({
                    folderName: folderName,
                    status: 'skipped',
                    reason: 'No translation found',
                    filesProcessed: imageFiles.length,
                    matchesFound: 0,
                    updatesMade: 0,
                    errors: 0
                });
                continue;
            }
            
            console.log(`   🎯 Mapping to: "${databaseSetName}"`);
            
            let folderMatches = 0;
            let folderUpdates = 0;
            let folderErrors = 0;
            const folderUnmatched = [];
            
            // Process each image file
            for (const filename of imageFiles) {
                const parsed = parseFilename(filename);
                
                if (!parsed.setCode || !parsed.cardNumber) {
                    folderUnmatched.push({
                        filename: filename,
                        reason: 'Could not parse filename'
                    });
                    continue;
                }
                
                // Normalize card number
                const normalizedCardNumber = normalizeCardNumber(parsed.cardNumber);
                
                // Find matching card in database
                const matchingCard = await new Promise((resolve, reject) => {
                    db.get(`
                        SELECT id, name, set_name, card_number, image_url 
                        FROM cards 
                        WHERE set_name = ? AND card_number = ?
                    `, [databaseSetName, normalizedCardNumber], (err, row) => {
                        if (err) reject(err);
                        else resolve(row);
                    });
                });
                
                if (matchingCard) {
                    folderMatches++;
                    
                    // Check if update is needed
                    const currentImageUrl = matchingCard.image_url;
                    const newImageUrl = `/scraped_images/${folderName}/${filename}`;
                    
                    if (currentImageUrl !== newImageUrl) {
                        // Update the database
                        await new Promise((resolve, reject) => {
                            db.run(`
                                UPDATE cards 
                                SET image_url = ? 
                                WHERE id = ?
                            `, [newImageUrl, matchingCard.id], (err) => {
                                if (err) reject(err);
                                else resolve();
                            });
                        });
                        
                        folderUpdates++;
                    }
                } else {
                    folderUnmatched.push({
                        filename: filename,
                        parsedSetCode: parsed.setCode,
                        parsedCardNumber: parsed.cardNumber,
                        normalizedCardNumber: normalizedCardNumber,
                        databaseSetName: databaseSetName,
                        reason: 'No matching card found in database'
                    });
                }
            }
            
            console.log(`   ✅ Matches: ${folderMatches}, Updates: ${folderUpdates}, Unmatched: ${folderUnmatched.length}`);
            
            results.processedFolders++;
            results.totalFilesProcessed += imageFiles.length;
            results.totalMatchesFound += folderMatches;
            results.totalUpdatesMade += folderUpdates;
            results.totalErrors += folderErrors;
            results.unmatchedFiles.push(...folderUnmatched);
            
            results.folderResults.push({
                folderName: folderName,
                databaseSetName: databaseSetName,
                status: 'completed',
                filesProcessed: imageFiles.length,
                matchesFound: folderMatches,
                updatesMade: folderUpdates,
                errors: folderErrors,
                unmatchedCount: folderUnmatched.length
            });
        }
        
        // Print final summary
        console.log('\n🎉 ULTIMATE UPDATE COMPLETE!');
        console.log('=' .repeat(60));
        console.log(`📊 Total folders processed: ${results.processedFolders}`);
        console.log(`📄 Total files processed: ${results.totalFilesProcessed}`);
        console.log(`🎯 Total matches found: ${results.totalMatchesFound}`);
        console.log(`✅ Total updates made: ${results.totalUpdatesMade}`);
        console.log(`❌ Total errors: ${results.totalErrors}`);
        console.log(`⏭️  Total unmatched files: ${results.unmatchedFiles.length}`);
        
        // Show folders with most matches
        const topFolders = results.folderResults
            .filter(f => f.status === 'completed')
            .sort((a, b) => b.matchesFound - a.matchesFound)
            .slice(0, 10);
        
        if (topFolders.length > 0) {
            console.log('\n🔝 TOP FOLDERS BY MATCHES:');
            console.log('=' .repeat(50));
            
            topFolders.forEach((folder, index) => {
                console.log(`${index + 1}. ${folder.folderName} → "${folder.databaseSetName}"`);
                console.log(`   Matches: ${folder.matchesFound}/${folder.filesProcessed} (${((folder.matchesFound/folder.filesProcessed)*100).toFixed(1)}%)`);
            });
        }
        
        // Show folders with no matches
        const noMatchFolders = results.folderResults
            .filter(f => f.status === 'completed' && f.matchesFound === 0);
        
        if (noMatchFolders.length > 0) {
            console.log('\n❌ FOLDERS WITH NO MATCHES:');
            console.log('=' .repeat(50));
            
            noMatchFolders.forEach((folder, index) => {
                console.log(`${index + 1}. ${folder.folderName} → "${folder.databaseSetName}" (${folder.filesProcessed} files)`);
            });
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        fs.writeFileSync('ultimate_update_results.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: ultimate_update_results.json');
        
        // Create summary report
        const summaryReport = {
            summary: {
                totalFolders: results.totalFolders,
                processedFolders: results.processedFolders,
                totalFilesProcessed: results.totalFilesProcessed,
                totalMatchesFound: results.totalMatchesFound,
                totalUpdatesMade: results.totalUpdatesMade,
                totalErrors: results.totalErrors,
                totalUnmatchedFiles: results.unmatchedFiles.length,
                successRate: results.totalFilesProcessed > 0 ? 
                    ((results.totalMatchesFound / results.totalFilesProcessed) * 100).toFixed(1) + '%' : '0%'
            },
            topFolders: topFolders,
            noMatchFolders: noMatchFolders,
            sampleUnmatchedFiles: results.unmatchedFiles.slice(0, 20)
        };
        
        fs.writeFileSync('ultimate_update_summary.json', JSON.stringify(summaryReport, null, 2));
        console.log('💾 Summary saved to: ultimate_update_summary.json');
        
        console.log('\n🎉 Ultimate update complete! Your database now has the maximum possible image coverage.');
        
    } catch (error) {
        console.error('❌ Error during update:', error);
    } finally {
        db.close();
    }
}

// Run the ultimate update
ultimateDatabaseUpdate().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});

