const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// File paths
const SCRAPED_IMAGES_DIR = path.join(__dirname, 'scraped_images');
const DATABASE_PATH = path.join(__dirname, 'cards.db');

// THE DEFINITIVE ROSETTA STONE - Database set name to folder name
const SET_NAME_TO_FOLDER_MAP = {
    // Promo sets
    '4 Points Promos': '4pointpromo',
    '5 Points Promos': '5pointpromo', 
    '6 Points Promos': '6pointpromo',
    
    // Attack on Titan sets
    'Attack on Titan: Origins of Power': 'aot01',
    'Attack on Titan: Battle for Humanity': 'aot02',
    'Attack on Titan: Apocalypse': 'aot03',
    'Attack on Titan: Origins of power Alts': 'aot01',
    'Attack on Titan: Battle for Humanity Alts': 'aot02',
    'Attack on Titan: Apocalypse Alts': 'aot03',
    'Attack on Titan: Origins of power Chromes': 'aot01',
    'Attack on Titan: Battle for Humanity Chromes': 'aot02',
    'Attack on Titan: Apocalypse Chromes': 'aot03',
    
    // Capcom League Kit
    'Capcom League Kit': 'capcomleaguekit',
    
    // Challenger series
    'Challenger: Cowboy Bebop': 'bebop',
    'Challenger: Cowboy Bebop Alts': 'bebop',
    'Challenger: Critical Role Mighty Nein': 'crmn',
    'Challenger: Critical Role Mighty Nein Alts': 'crmn',
    'Challenger: Critical Role Vox Machina': 'crvm',
    'Challenger: Critical Role Vox Machina Alts': 'crvm',
    'Challenger: Godzilla and Mothra': 'godzilla',
    'Challenger: Godzilla and Mothra Alts': 'godzilla',
    'Challenger: King Ghidorah and Rodan': 'kingghidorah',
    'Challenger: King Ghidorah and Rodan Alts': 'kingghidorah',
    'Challenger: My Hero Academia Dark Hero Arc': 'mha01',
    'Challenger: My Hero Academia Dark Hero Arc Alts': 'mha01',
    'Challenger: Solo Leveling': 'sl01',
    'Challenger: Solo Leveling Alts': 'sl01',
    'Challenger: Star Trek Lower Decks': 'startrek',
    'Challenger: Star Trek Lower Decks Alts': 'startrek',
    'Challenger: Street Fighter 6': 'sf60x',
    
    // Teenage Mutant Ninja Turtles
    'Teenage Mutant Ninja Turtles': 'tmnt01',
    
    // UFS Legacy sets
    'UFS Legacy: Darkstalkers': 'darkstalkers',
    'UFS Legacy: Darkstalkers Tin': 'darkstalkerstin',
    'UFS Legacy: Street Fighter': 'streetfighter',
    'UFS Legacy: Street Fighter V': 'sf5',
    'UFS Legacy: Soul Calibur III': 'soulcalibur3',
    'UFS Legacy: Soul Calibur VI': 'soulcalibur6',
    'UFS Legacy: Tekken 6': 'tekken6',
    'UFS Legacy: Tekken 8': 'tk801',
    'UFS Legacy: Mega Man': 'megaman',
    'UFS Legacy: Red Horizon': 'redhorizon',
    'UFS Legacy: Shadowar': 'shadowar',
    'UFS Legacy: King of Fighters': 'kingoffighters',
    'UFS Legacy: King of Fighters XIII': 'kofxiii',
    'UFS Legacy: Mortal Kombat': 'mortalkombat',
    'UFS Legacy: Warhammer 40,000': 'warhammer',
    'UFS Legacy: BattleCON Indines': 'indines',
    'UFS Legacy: SNK vs Capcom': 'snk',
    'UFS Legacy: Penny Arcade': 'penny',
    
    // Universus sets
    'Universus: World Warriors': 'worldwarriors',
    'Universus: Warriors Dream': 'warriorsdream',
    'Universus: Extreme Rivals': 'extremerivals',
    'Universus: Flames of Fame': 'flamesoffame',
    'Universus: Ryu vs Akuma': 'ryuvsakuma',
    'Universus: Soul Arena': 'soularena',
    'Universus: Tale of Swords': 'taleofswords',
    'Universus: Siegfried vs Sophitia': 'siegfriedvssophitia',
    'Universus: Battle for Power': 'battleforpower',
    'Universus: Cutting Edge': 'cuttingedge',
    'Universus: Rise of Masters': 'riseofmasters',
    'Universus: Next Level': 'nextlevel',
    'Universus: Deadly Ground': 'deadlyground',
    'Universus: Flash of Blades': 'flashofblades',
    'Universus: Domination': 'domination',
    'Universus: Platinum': 'platinum',
    'Universus: 7th Cross': '7thcross',
    'Universus: Neo Max': 'neomax',
    'Universus: Fight For': 'fightfor',
    
    // Yu Yu Hakusho
    'Yu Yu Hakusho': 'yyh',
    'Yu Yu Hakusho: Dark Tournament': 'yyhdt',
    
    // Tales of series
    'Tales of Vesperia': 'tov',
    'Tales of Symphonia': 'ts01',
    
    // Street Fighter sets (additional mappings)
    'Street Fighter': 'streetfighter',
    'Street Fighter V': 'sf5',
    'World Warriors': 'worldwarriors',
    'Warriors Dream': 'warriorsdream',
    'Extreme Rivals': 'extremerivals',
    'Flames of Fame': 'flamesoffame',
    'Ryu vs Akuma': 'ryuvsakuma',
    
    // Soul Calibur sets
    'Soul Calibur III': 'soulcalibur3',
    'Soul Calibur VI': 'soulcalibur6',
    'Soul Arena': 'soularena',
    'Tale of Swords': 'taleofswords',
    'Siegfried vs Sophitia': 'siegfriedvssophitia',
    
    // Darkstalkers sets
    'Darkstalkers': 'darkstalkers',
    'Darkstalkers Tin': 'darkstalkerstin',
    
    // Tekken sets
    'Tekken 6': 'tekken6',
    'Tekken 8': 'tk801',
    
    // Mega Man sets
    'Mega Man': 'megaman',
    'Battle for Power': 'battleforpower',
    'Cutting Edge': 'cuttingedge',
    'Rise of Masters': 'riseofmasters',
    'Next Level': 'nextlevel',
    
    // Red Horizon sets
    'Red Horizon': 'redhorizon',
    'Deadly Ground': 'deadlyground',
    'Flash of Blades': 'flashofblades',
    
    // Shadowar sets
    'Shadowar': 'shadowar',
    'Domination': 'domination',
    'Platinum': 'platinum',
    '7th Cross': '7thcross',
    
    // King of Fighters sets
    'King of Fighters': 'kingoffighters',
    'King of Fighters XIII': 'kofxiii',
    'Neo Max': 'neomax',
    'Fight For': 'fightfor',
    
    // Other sets
    'Mortal Kombat': 'mortalkombat',
    'Warhammer 40,000': 'warhammer',
    'BattleCON Indines': 'indines',
    'SNK vs Capcom': 'snk',
    'Penny Arcade': 'penny',
    'Cowboy Bebop': 'bebop',
};

/**
 * Normalize card number to 3-digit string with leading zeros
 */
function normalizeCardNumber(cardNumber) {
    if (!cardNumber) return '001';
    
    // Convert to string and remove any non-numeric characters
    const numStr = String(cardNumber).replace(/[^\d]/g, '');
    
    // If empty after removing non-numeric, default to 001
    if (!numStr) return '001';
    
    // Pad with leading zeros to make it 3 digits
    return numStr.padStart(3, '0');
}

/**
 * Construct expected filename based on folder code and card number
 */
function constructExpectedFilename(folderCode, cardNumber) {
    const normalizedNumber = normalizeCardNumber(cardNumber);
    return `${folderCode}_${normalizedNumber}.jpg`;
}

/**
 * Check if image file exists at the expected path
 */
function checkImageExists(folderCode, expectedFilename) {
    const fullPath = path.join(SCRAPED_IMAGES_DIR, folderCode, expectedFilename);
    return fs.existsSync(fullPath);
}

/**
 * Get cards with broken image URLs
 */
function getBrokenCards(db) {
    console.log('🔍 Finding cards with broken image URLs...');
    
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, set_name, card_number, image_url 
            FROM cards 
            WHERE image_url IS NULL 
               OR image_url LIKE '%uvsultra.com%'
               OR image_url LIKE '%universus.cards%'
        `;
        
        db.all(query, (err, rows) => {
            if (err) {
                reject(err);
            } else {
                console.log(`📋 Found ${rows.length} cards with broken image URLs`);
                resolve(rows);
            }
        });
    });
}

/**
 * Update a card's image URL in the database
 */
function updateCardImageUrl(db, cardId, newImageUrl) {
    return new Promise((resolve, reject) => {
        const updateQuery = `UPDATE cards SET image_url = ? WHERE id = ?`;
        
        db.run(updateQuery, [newImageUrl, cardId], function(err) {
            if (err) {
                reject(err);
            } else {
                resolve(this.changes);
            }
        });
    });
}

/**
 * Process a single broken card and attempt to fix its image URL
 */
async function processBrokenCard(db, card) {
    const { id, name, set_name, card_number } = card;
    
    // Check if we have a mapping for this set
    const folderCode = SET_NAME_TO_FOLDER_MAP[set_name];
    if (!folderCode) {
        console.log(`⚠️  No folder mapping for set: "${set_name}" (card: ${name})`);
        return false;
    }
    
    // Construct expected filename
    const expectedFilename = constructExpectedFilename(folderCode, card_number);
    
    // Check if file exists
    if (!checkImageExists(folderCode, expectedFilename)) {
        console.log(`⚠️  Image not found: ${folderCode}/${expectedFilename} (card: ${name})`);
        return false;
    }
    
    // File exists! Update the database
    const newImageUrl = `scraped_images/${folderCode}/${expectedFilename}`;
    
    try {
        await updateCardImageUrl(db, id, newImageUrl);
        console.log(`✅ Fixed: "${name}" → ${newImageUrl}`);
        return true;
    } catch (error) {
        console.error(`❌ Failed to update card ${id}:`, error);
        return false;
    }
}

/**
 * Main function to perform targeted image URL updates
 */
async function performFinalImageUpdate() {
    console.log('\n🎯 === FINAL TARGETED IMAGE UPDATE ===');
    console.log('🔧 Fixing broken image URLs with precise ID-based matching\n');
    
    try {
        // Open database connection
        const db = new sqlite3.Database(DATABASE_PATH);
        console.log('✅ Connected to database');
        
        // Get cards with broken image URLs
        const brokenCards = await getBrokenCards(db);
        
        if (brokenCards.length === 0) {
            console.log('🎉 No broken cards found! All image URLs are already correct.');
            db.close();
            return;
        }
        
        console.log('\n🔧 Processing broken cards...\n');
        
        let fixedCount = 0;
        let unfixableCount = 0;
        const unfixableSets = new Set();
        
        // Process each broken card
        for (const card of brokenCards) {
            const wasFixed = await processBrokenCard(db, card);
            
            if (wasFixed) {
                fixedCount++;
            } else {
                unfixableCount++;
                if (card.set_name) {
                    unfixableSets.add(card.set_name);
                }
            }
        }
        
        // Close database
        db.close();
        
        // Final report
        console.log('\n🎉 === FINAL IMAGE UPDATE COMPLETE ===');
        console.log(`📊 Total broken cards processed: ${brokenCards.length}`);
        console.log(`✅ Cards fixed with new image URLs: ${fixedCount}`);
        console.log(`⚠️  Cards still without images: ${unfixableCount}`);
        
        if (unfixableSets.size > 0) {
            console.log(`\n📋 Sets with unfixable cards (${unfixableSets.size}):`);
            [...unfixableSets].sort().forEach((setName, i) => {
                console.log(`   ${i + 1}. "${setName}"`);
            });
        }
        
        console.log('\n🏆 Targeted image update completed successfully!');
        
    } catch (error) {
        console.error('❌ Error performing final image update:', error);
        throw error;
    }
}

// Run the script
if (require.main === module) {
    performFinalImageUpdate()
        .then(() => {
            console.log('✅ Script completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Script failed:', error);
            process.exit(1);
        });
}

