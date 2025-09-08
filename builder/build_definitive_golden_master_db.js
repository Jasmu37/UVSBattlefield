const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// File paths
const COMPLETE_CARD_DATABASE = path.join(__dirname, '..', 'src', 'complete_card_database.json');
const SCRAPED_IMAGES_DIR = path.join(__dirname, 'scraped_images');
const DATABASE_PATH = path.join(__dirname, 'cards.db');

// THE DEFINITIVE TRANSLATION MAP - Full set name to folder code
const SET_NAME_TO_FOLDER_CODE = {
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
    
    // Add more mappings as discovered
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
 * Normalize card number to 3-digit string with leading zeros
 */
function normalizeCardNumber(cardNumber) {
    if (!cardNumber) return '001';
    
    // Convert to string and remove any non-numeric characters
    const numStr = String(cardNumber).replace(/[^\d]/g, '');
    
    // Pad with leading zeros to make it 3 digits
    return numStr.padStart(3, '0');
}

/**
 * Construct expected filename based on set code and card number
 */
function constructExpectedFilename(setCode, cardNumber) {
    const normalizedNumber = normalizeCardNumber(cardNumber);
    return `${setCode}_${normalizedNumber}.jpg`;
}

/**
 * Check if image file exists at the expected path
 */
function checkImageExists(setCode, expectedFilename) {
    const fullPath = path.join(SCRAPED_IMAGES_DIR, setCode, expectedFilename);
    return fs.existsSync(fullPath);
}

/**
 * Get image URL for a card based on ID-based matching
 */
function getImageUrlForCard(card) {
    // Get set name and card number
    const setName = card.set;
    const cardNumber = card.number;
    
    if (!setName) {
        console.log(`⚠️  Card "${card.name}" has no set name`);
        return null;
    }
    
    // Translate set name to folder code
    const setCode = SET_NAME_TO_FOLDER_CODE[setName];
    if (!setCode) {
        console.log(`⚠️  No folder code found for set: "${setName}"`);
        return null;
    }
    
    // Construct expected filename
    const expectedFilename = constructExpectedFilename(setCode, cardNumber);
    
    // Check if file exists
    if (checkImageExists(setCode, expectedFilename)) {
        const imageUrl = `scraped_images/${setCode}/${expectedFilename}`;
        return imageUrl;
    } else {
        console.log(`⚠️  Image not found: ${setCode}/${expectedFilename} for card "${card.name}"`);
        return null;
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
 * Main function to build the definitive Golden Master database
 */
async function buildDefinitiveGoldenMasterDatabase() {
    console.log('\n🏆 === DEFINITIVE GOLDEN MASTER DATABASE BUILDER ===');
    console.log('📊 Building the final cards.db with perfect ID-based image matching\n');
    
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
        
        // Process each card individually
        console.log('\n🔍 Processing cards with ID-based image matching...\n');
        
        let processedCount = 0;
        let matchedCount = 0;
        let unmatchedCount = 0;
        const unmatchedSets = new Set();
        
        for (const card of allCards) {
            processedCount++;
            
            // Get image URL using ID-based matching
            const imageUrl = getImageUrlForCard(card);
            
            if (imageUrl) {
                matchedCount++;
                card.image_url = imageUrl;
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
        console.log('\n🎉 === DEFINITIVE GOLDEN MASTER DATABASE COMPLETE ===');
        console.log(`📊 Total cards processed: ${processedCount}`);
        console.log(`✅ Cards with matched images: ${matchedCount}`);
        console.log(`⚠️  Cards without images: ${unmatchedCount}`);
        console.log(`📁 Database saved to: ${DATABASE_PATH}`);
        
        if (unmatchedSets.size > 0) {
            console.log(`\n📋 Sets with unmatched cards (${unmatchedSets.size}):`);
            [...unmatchedSets].sort().forEach((setName, i) => {
                console.log(`   ${i + 1}. "${setName}"`);
            });
        }
        
        console.log('\n🏆 The definitive Golden Master database is ready!');
        
    } catch (error) {
        console.error('❌ Error building definitive Golden Master database:', error);
        throw error;
    }
}

// Run the script
if (require.main === module) {
    buildDefinitiveGoldenMasterDatabase()
        .then(() => {
            console.log('✅ Script completed successfully');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Script failed:', error);
            process.exit(1);
        });
}

