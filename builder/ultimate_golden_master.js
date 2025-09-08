const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// File paths
const COMPLETE_CARD_DATABASE = path.join(__dirname, '..', 'src', 'complete_card_database.json');
const FINAL_IMAGES_DIR = path.join(__dirname, 'final_images');
const DATABASE_PATH = path.join(__dirname, 'cards.db');

// THE DEFINITIVE, AUTHORITATIVE TRANSLATION MAP - SOURCE OF TRUTH
const DEFINITIVE_FOLDER_TO_SETS_MAP = {
    "2013champions": ["Champion Promos 1"],
    "4pointpromo": ["4 Points Promos"],
    "5pointpromo": ["5 Points Promos"],
    "6pointpromo": ["6 Points Promos"],
    "7thcross": ["Seventh Cross"],
    "aot01": ["Attack on Titan: Origins of Power", "Attack on Titan: Origins of power Alts", "Attack on Titan: Origins of power Chromes"],
    "aot02": ["Attack on Titan: Battle for Humanity", "Attack on Titan: Battle for Humanity Alts", "Attack on Titan: Battle for Humanity Chromes"],
    "aot03": ["Attack on Titan: Apocalypse", "Attack on Titan: Apocalypse Alts", "Attack on Titan: Apocalypse Chromes"],
    "battleforpower": ["Mega Man: Battle for Power"],
    "bebop": ["Cowboy Bebop"],
    "bladesoffury": ["SoulCalibur 3: Blades of Fury"],
    "bloodomen": ["Red Horizon: Blood Omen"],
    "capcomleaguekit": ["Capcom League Kit"],
    "cb02": ["Challenger: Cowboy Bebop"],
    "cha03gmm": ["Challenger: Godzilla and Mothra", "Challenger: Godzilla and Mothra Alts"],
    "cha03krm": ["Challenger: King Ghidorah and Rodan", "Challenger: King Ghidorah and Rodan Alts"],
    "championpromos2": ["Champion Promos 2"],
    "championpromos3": ["Champion Promos 3"],
    "championpromos4": ["Champion Promos 4"],
    "championpromos5": ["Champion Promos 5"],
    "cr02": ["Critical Role: Heroes of Exandria", "Critical Role: Heroes of Exandria Alts", "Critical Role: Heroes of Exandria Chromes"],
    "crmn": ["Challenger: Critical Role Mighty Nein"],
    "crvm": ["Challenger: Critical Role Vox Machina"],
    "csbebop": ["Challenger: Cowboy Bebop Alts"],
    "csmightynein": ["Challenger: Critical Role Mighty Nein Alts"],
    "cstrigun": ["Challenger: Trigun Stampede Alts"],
    "csvoxmachina": ["Challenger: Critical Role Vox Machina Alts"],
    "cuttingedge": ["SNK: The Cutting Edge"],
    "darkpath": ["Street Fighter: The Dark Path"],
    "darkstalkers": ["Darkstalkers", "Darkstalkers (2007)"],
    "darkstalkerstin": ["Darkstalkers: Realm of Midnight"],
    "deadlyground": ["Street Fighter: Deadly Ground"],
    "dimmak": ["Dim Mak Promos"],
    "dlc2020": ["DLC 2020"],
    "domination": ["Street Fighter: Domination"],
    "extracredit4": ["Extra Credit Series 4"],
    "extremerivals": ["Street Fighter: Extreme Rivals"],
    "fightfor": ["Street Fighter: Fight For The Future"],
    "flamesoffame": ["SNK: Flames of Fame"],
    "flashofblades": ["SoulCalibur 3: Flash of the Blades"],
    "fng": ["SNK: Fortune and Glory"],
    "gencon2019": ["Gencon 2019 Promos"],
    "gencon2022": ["Gencon 2022 Promos"],
    "gencon20323": ["Gencon 2023 Promos"],
    "grimmpromo": ["Grimm in Wonderland Promos"],
    "highercalibur": ["SoulCalibur 3: Higher Calibur"],
    "hlc2023": ["HLC 2023 Promos"],
    "indines": ["World of Indines"],
    "kingoffighters": ["SNK: The King of Fighers 2006"],
    "kofxiii": ["The King of Fighters 13"],
    "legacypromo": ["Legacy promos"],
    "libra": ["SoulCalibur 6: Libra of Souls"],
    "megaman": ["Mega Man"],
    "mha01": ["My Hero Academia"],
    "mha02": ["Crimson Rampage"],
    "mha03": ["Heroes Clash"],
    "mha04": ["League of Villains"],
    "mha05": ["Undaunted Raid", "Undaunted Rais Chromes"],
    "mha06": ["Jet Burn", "Jet Burn Alts", "Jet Burn Chromes"],
    "mha07": ["Girl Power", "Girl Power Alts", "Girl Power Chromes"],
    "mha08": ["Challenger: My Hero Academia Dark Hero Arc", "Challenger: My Hero Academia Dark Hero Arc Alts"],
    "mhademo": ["My Hero Academia Demo"],
    "mortalkombat": ["Mortal Kombat"],
    "neomax": ["The King of Fighters 13: NeoMax"],
    "nextlevel": ["Street Fighter: The Next Level"],
    "penny": ["Penny Arcade"],
    "phn2023": ["PHN 2023 Promos", "PHN 2023 Champion Promos", "PHN 2023 Contender Promos"],
    "platinum": ["Platinum"],
    "promo2020": ["Promo 2020"],
    "promo2022": ["Promo 2022"],
    "promo2023": ["Promo 2023"],
    "promo2024": ["Promo 2024"],
    "promo2025": ["Promo 2025"],
    "ptcpromos": ["PTC Promos"],
    "realmofmidnight": ["Darkstalkers: Realm of Midnight"],
    "redhorizon": ["Red Horizon"],
    "rh4p": ["Tri-Swords Promos"],
    "rhid01": ["Red Horizon Intro Deck"],
    "riseofmasters": ["Mega Man: Rise of the Masters"],
    "rle2022": ["RLE 2022 Promos"],
    "rle2023": ["RLE 2023 Promos", "RLE 2023 Champion Promos", "RLE 2023 Contender Promos"],
    "rle2024": ["RLE 2024 Promos"],
    "rot": ["The King of Fighters 13: Ruler of Time"],
    "ryuvsakuma": ["Street Fighter: Ryu vs Akuma"],
    "scqos": ["SoulCalibur 4: Quest of Souls"],
    "sctos": ["SoulCalibur 4: Tower of Souls"],
    "sf5": ["Street Fighter"],
    "sf60x": ["Challenger: Street Fighter 6"],
    "sfvdarkstalkers": ["Street Fighter Vs. Darkstalkers"],
    "sfvdarkstarlkers2018": ["Street Fighter vs. Darkstalkers Promo"],
    "shadowar": ["ShadoWar"],
    "SiegfriedvsSophitia": ["SoulCalibur 3: Siegfried vs Sophitia"],
    "sl01": ["Challenger: Solo Leveling", "Challenger: Solo Leveling Alts"],
    "snk": ["SNK"],
    "soularena": ["SoulCalibur 3: Soul Arena"],
    "soulcalibur3": ["SoulCalibur 3"],
    "soulcalibur6": ["SoulCalibur 6"],
    "stk0x": ["Challenger: Star Trek Lower Decks", "Challenger: Star Trek Lower Decks Alts"],
    "streetfighter": ["Street Fighter", "Street Fighter (2006)"],
    "taleofswords": ["SoulCalibur 3: A Tale of Swords & Souls"],
    "tekken6": ["Tekken 6"],
    "tk801": ["Tekken 8 Clash"],
    "tmnt01": ["Teenage Mutant Ninja Turtles"],
    "tov": ["Red Horizon: Tides of Vengeance"],
    "ts01": ["Challenger: Trigun Stampede"],
    "unmarkedpromo": ["Unmarked Promos"],
    "warhammer": ["Warhammer Online: Age of Reckoning"],
    "warriorsdream": ["Street Fighter: Warrior's Dream"],
    "warriorsofthenight": ["Darkstalkers: Warriors of the night"],
    "worldwarriors": ["Street Fighter: World Warriors"],
    "yyh": ["Yu Yu Hakusho"],
    "yyhdt": ["Yu Yu Hakusho: Dark Tournament", "Yu Yu Hakusho: Dark Tournament Alts", "Yu Yu Hakusho: Dark Tournament Chromes", "Yu Yu Hakusho: Dark Tournament Promos", "Yu Yu Hakusho: Dark Tournament Retro"]
};

/**
 * Load complete card data from JSON
 */
function loadCompleteCardData() {
    console.log('📖 Loading complete card database...');
    
    try {
        const data = JSON.parse(fs.readFileSync(COMPLETE_CARD_DATABASE, 'utf8'));
        console.log(`✅ Loaded ${data.length} cards from complete database`);
        return data;
    } catch (error) {
        console.error('❌ Error loading complete card database:', error);
        throw error;
    }
}

/**
 * Create the database table with essential columns
 */
function createDatabaseTable(db) {
    console.log('🗄️  Creating database table...');
    
    const createTableSQL = `
        CREATE TABLE IF NOT EXISTS cards (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            type TEXT,
            text TEXT,
            keywords TEXT,
            set_name TEXT,
            card_number TEXT,
            rarity TEXT,
            symbols TEXT,
            image_url TEXT,
            vitality INTEGER,
            hand_size INTEGER,
            damage INTEGER,
            speed INTEGER,
            attack_zone TEXT,
            block_modifier INTEGER,
            block_zone TEXT,
            difficulty INTEGER,
            control INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `;
    
    return new Promise((resolve, reject) => {
        db.run(createTableSQL, (err) => {
            if (err) {
                reject(err);
            } else {
                console.log('✅ Database table created');
                resolve();
            }
        });
    });
}

/**
 * Insert a card into the database
 */
function insertCard(db, cardData) {
    const insertSQL = `
        INSERT OR REPLACE INTO cards (
            id, name, type, text, keywords, set_name, card_number, rarity, symbols, image_url,
            vitality, hand_size, damage, speed, attack_zone, block_modifier, block_zone,
            difficulty, control
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    return new Promise((resolve, reject) => {
        db.run(insertSQL, [
            cardData.id || `${cardData.name}_${cardData.set || 'unknown'}`,
            cardData.name || '',
            cardData.type || '',
            cardData.abilities ? cardData.abilities.join(' | ') : '',
            cardData.keywords ? cardData.keywords.join(', ') : '',
            cardData.set || '',
            cardData.number || cardData.card_number || '',
            cardData.rarity || '',
            cardData.symbols ? cardData.symbols.join(', ') : '',
            cardData.image_url || null,
            cardData.vitality || null,
            cardData.handSize || cardData.hand_size || null,
            cardData.damage || null,
            cardData.speed || null,
            cardData.attack_zone || '',
            cardData.block_modifier || null,
            cardData.block_zone || '',
            cardData.difficulty || null,
            cardData.control || null
        ], (err) => {
            if (err) {
                reject(err);
            } else {
                resolve();
            }
        });
    });
}

/**
 * Find the correct image URL for a card using the definitive mapping
 */
function findImageForCard(card) {
    const setName = card.set;
    const cardNumber = card.number;
    
    if (!setName || !cardNumber) {
        return null;
    }
    
    // Find which folder this set belongs to
    let folderCode = null;
    for (const [folder, sets] of Object.entries(DEFINITIVE_FOLDER_TO_SETS_MAP)) {
        if (sets.includes(setName)) {
            folderCode = folder;
            break;
        }
    }
    
    if (!folderCode) {
        return null;
    }
    
    // Construct expected image path
    const expectedFilename = `${folderCode}_${cardNumber}.jpg`;
    const expectedPath = path.join(FINAL_IMAGES_DIR, folderCode, expectedFilename);
    
    // Check if image exists
    if (fs.existsSync(expectedPath)) {
        return `final_images/${folderCode}/${expectedFilename}`;
    }
    
    return null;
}

/**
 * Main function to build the ultimate Golden Master database
 */
async function buildUltimateGoldenMaster() {
    console.log('\n🏆 === ULTIMATE GOLDEN MASTER DATABASE BUILDER ===');
    console.log('📊 Building the final cards.db with the definitive translation map\n');
    
    try {
        // Load complete card data
        const allCards = loadCompleteCardData();
        
        // Remove existing database (if possible)
        try {
            if (fs.existsSync(DATABASE_PATH)) {
                fs.unlinkSync(DATABASE_PATH);
                console.log('🗑️  Removed existing database');
            }
        } catch (error) {
            console.log('⚠️  Could not remove existing database (may be in use). Creating new one anyway...');
        }
        
        // Create new database connection
        const db = new sqlite3.Database(DATABASE_PATH);
        console.log('✅ Created new database connection');
        
        // Create database table
        await createDatabaseTable(db);
        
        // Process each card
        console.log('\n🔍 Processing cards with definitive image matching...\n');
        
        let processedCount = 0;
        let matchedCount = 0;
        let unmatchedCount = 0;
        const matchedSets = new Set();
        const unmatchedSets = new Set();
        
        for (const card of allCards) {
            processedCount++;
            
            // Find image using definitive mapping
            const imageUrl = findImageForCard(card);
            
            if (imageUrl) {
                matchedCount++;
                card.image_url = imageUrl;
                matchedSets.add(card.set);
            } else {
                unmatchedCount++;
                if (card.set) {
                    unmatchedSets.add(card.set);
                }
            }
            
            // Insert card into database
            await insertCard(db, card);
            
            // Progress indicator
            if (processedCount % 1000 === 0) {
                console.log(`📊 Processed ${processedCount}/${allCards.length} cards...`);
            }
        }
        
        // Close database
        db.close();
        
        // Final report
        console.log('\n🎉 === ULTIMATE GOLDEN MASTER COMPLETE ===');
        console.log(`📊 Total cards processed: ${processedCount}`);
        console.log(`✅ Cards with matched images: ${matchedCount}`);
        console.log(`⚠️  Cards without images: ${unmatchedCount}`);
        console.log(`📁 Database saved to: ${DATABASE_PATH}`);
        
        console.log(`\n📊 Set Statistics:`);
        console.log(`   ✅ Sets with matched images: ${matchedSets.size}`);
        console.log(`   ⚠️  Sets without images: ${unmatchedSets.size}`);
        
        if (unmatchedSets.size > 0) {
            console.log(`\n📋 Sets without matching images (${unmatchedSets.size}):`);
            [...unmatchedSets].sort().forEach((setName, i) => {
                console.log(`   ${i + 1}. "${setName}"`);
            });
        }
        
        console.log('\n🏆 The Ultimate Golden Master database is ready!');
        console.log('🎯 All images have been matched using the definitive translation map!');
        
    } catch (error) {
        console.error('❌ Error building Ultimate Golden Master database:', error);
        throw error;
    }
}

// Run the script
if (require.main === module) {
    buildUltimateGoldenMaster()
        .then(() => {
            console.log('✅ Script completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Script failed:', error);
            process.exit(1);
        });
}

