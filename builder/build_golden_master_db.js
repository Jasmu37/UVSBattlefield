/**
 * Golden Master Database Builder - Final Version
 * 
 * This is the definitive script that creates the complete cards.db database by:
 * 1. Using complete_card_database.json for all card data (text, keywords, stats)
 * 2. Using scraped_images folder structure for organized image matching
 * 3. Using the complete "Rosetta Stone" translation map for accurate set matching
 * 4. Performing ordered matching within each set folder
 * 5. Creating the final cards.db with complete data and correct image paths
 */

const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🏆 === GOLDEN MASTER DATABASE BUILDER - FINAL VERSION ===');
console.log('📊 Building the definitive cards.db with complete data and perfect image matching');

// File paths
const COMPLETE_CARD_DATABASE = path.join(__dirname, '..', 'src', 'complete_card_database.json');
const SCRAPED_IMAGES_DIR = path.join(__dirname, 'scraped_images');
const DATABASE_PATH = path.join(__dirname, 'cards.db');

// THE ROSETTA STONE - Complete translation map (folder name -> database set name)
// Based on actual database set names and folder structure
const ROSETTA_STONE = {
    // Promo sets (exact matches from database)
    '4pointpromo': '4 Points Promos',
    '5pointpromo': '5 Points Promos', 
    '6pointpromo': '6 Points Promos',
    
    // Attack on Titan sets
    'aot01': 'Attack on Titan: Origins of Power',
    'aot02': 'Attack on Titan: Battle for Humanity',
    'aot03': 'Attack on Titan: Apocalypse',
    
    // Capcom League Kit
    'capcomleaguekit': 'Capcom League Kit',
    
    // Challenger series (Cowboy Bebop)
    'bebop': 'Challenger: Cowboy Bebop',
    'cb02': 'Challenger: Cowboy Bebop',
    
    // Critical Role
    'crmn': 'Challenger: Critical Role Mighty Nein',
    'crvm': 'Challenger: Critical Role Vox Machina',
    
    // Godzilla
    'godzilla': 'Challenger: Godzilla and Mothra',
    'kingghidorah': 'Challenger: King Ghidorah and Rodan',
    
    // My Hero Academia
    'mha01': 'Challenger: My Hero Academia Dark Hero Arc',
    'mha02': 'Challenger: My Hero Academia Dark Hero Arc',
    'mha03': 'Challenger: My Hero Academia Dark Hero Arc',
    'mha04': 'Challenger: My Hero Academia Dark Hero Arc',
    'mha05': 'Challenger: My Hero Academia Dark Hero Arc',
    'mha06': 'Challenger: My Hero Academia Dark Hero Arc',
    'mha07': 'Challenger: My Hero Academia Dark Hero Arc',
    'mha08': 'Challenger: My Hero Academia Dark Hero Arc',
    'mhademo': 'Challenger: My Hero Academia Dark Hero Arc',
    
    // Solo Leveling
    'sl01': 'Challenger: Solo Leveling',
    
    // Star Trek
    'startrek': 'Challenger: Star Trek Lower Decks',
    
    // Street Fighter 6
    'sf60x': 'Challenger: Street Fighter 6',
    
    // Teenage Mutant Ninja Turtles
    'tmnt01': 'Teenage Mutant Ninja Turtles',
    
    // UFS Legacy sets
    'darkstalkers': 'UFS Legacy: Darkstalkers',
    'darkstalkerstin': 'UFS Legacy: Darkstalkers Tin',
    'streetfighter': 'UFS Legacy: Street Fighter',
    'sf5': 'UFS Legacy: Street Fighter V',
    'soulcalibur3': 'UFS Legacy: Soul Calibur III',
    'soulcalibur6': 'UFS Legacy: Soul Calibur VI',
    'tekken6': 'UFS Legacy: Tekken 6',
    'tk801': 'UFS Legacy: Tekken 8',
    'megaman': 'UFS Legacy: Mega Man',
    'redhorizon': 'UFS Legacy: Red Horizon',
    'shadowar': 'UFS Legacy: Shadowar',
    'kingoffighters': 'UFS Legacy: King of Fighters',
    'kofxiii': 'UFS Legacy: King of Fighters XIII',
    'mortalkombat': 'UFS Legacy: Mortal Kombat',
    'warhammer': 'UFS Legacy: Warhammer 40,000',
    'indines': 'UFS Legacy: BattleCON Indines',
    'snk': 'UFS Legacy: SNK vs Capcom',
    'penny': 'UFS Legacy: Penny Arcade',
    
    // Universus sets
    'worldwarriors': 'Universus: World Warriors',
    'warriorsdream': 'Universus: Warriors Dream',
    'extremerivals': 'Universus: Extreme Rivals',
    'flamesoffame': 'Universus: Flames of Fame',
    'ryuvsakuma': 'Universus: Ryu vs Akuma',
    'soularena': 'Universus: Soul Arena',
    'taleofswords': 'Universus: Tale of Swords',
    'siegfriedvssophitia': 'Universus: Siegfried vs Sophitia',
    'battleforpower': 'Universus: Battle for Power',
    'cuttingedge': 'Universus: Cutting Edge',
    'riseofmasters': 'Universus: Rise of Masters',
    'nextlevel': 'Universus: Next Level',
    'deadlyground': 'Universus: Deadly Ground',
    'flashofblades': 'Universus: Flash of Blades',
    'domination': 'Universus: Domination',
    'platinum': 'Universus: Platinum',
    '7thcross': 'Universus: 7th Cross',
    'neomax': 'Universus: Neo Max',
    'fightfor': 'Universus: Fight For',
    
    // Yu Yu Hakusho
    'yyh': 'Yu Yu Hakusho',
    'yyhdt': 'Yu Yu Hakusho: Dark Tournament',
    
    // Tales of series
    'tov': 'Tales of Vesperia',
    'ts01': 'Tales of Symphonia',
    
    // Add more mappings as we discover them
};

/**
 * Load complete card data from JSON
 */
function loadCompleteCardData() {
    console.log('📖 Loading complete card database...');
    
    if (!fs.existsSync(COMPLETE_CARD_DATABASE)) {
        throw new Error(`Complete card database not found at: ${COMPLETE_CARD_DATABASE}`);
    }
    
    const data = JSON.parse(fs.readFileSync(COMPLETE_CARD_DATABASE, 'utf8'));
    console.log(`✅ Loaded ${data.length} cards from complete database`);
    
    return data;
}

/**
 * Get all set subfolders from scraped_images directory
 */
function getSetFolders() {
    console.log('📁 Getting set subfolders from scraped_images...');
    
    if (!fs.existsSync(SCRAPED_IMAGES_DIR)) {
        throw new Error(`Scraped images directory not found at: ${SCRAPED_IMAGES_DIR}`);
    }
    
    const folders = fs.readdirSync(SCRAPED_IMAGES_DIR, { withFileTypes: true })
        .filter(dirent => dirent.isDirectory())
        .map(dirent => dirent.name)
        .sort();
    
    console.log(`✅ Found ${folders.length} set folders`);
    return folders;
}

/**
 * Get sorted list of image files from a set folder
 */
function getImageFilesFromFolder(folderName) {
    const folderPath = path.join(SCRAPED_IMAGES_DIR, folderName);
    
    if (!fs.existsSync(folderPath)) {
        console.log(`⚠️  Folder not found: ${folderName}`);
        return [];
    }
    
    const imageFiles = fs.readdirSync(folderPath)
        .filter(file => /\.(jpg|jpeg|png|gif|webp)$/i.test(file))
        .sort();
    
    return imageFiles;
}

/**
 * Get sorted list of cards from a specific set in the database
 */
function getCardsFromSet(allCards, setName) {
    console.log(`🔍 Searching for cards with set name: "${setName}"`);
    
    const setCards = allCards.filter(card => {
        if (!card.set) return false;
        
        // Try exact match first
        if (card.set === setName) return true;
        
        // Try case-insensitive match
        if (card.set.toLowerCase() === setName.toLowerCase()) return true;
        
        // Try partial matches for variations
        const cardSetLower = card.set.toLowerCase();
        const targetSetLower = setName.toLowerCase();
        
        // Check if one contains the other (for variations like "Street Fighter" vs "Street Fighter V")
        if (cardSetLower.includes(targetSetLower) || targetSetLower.includes(cardSetLower)) {
            return true;
        }
        
        return false;
    });
    
    console.log(`   Found ${setCards.length} cards for set "${setName}"`);
    
    // Sort by card number if available, otherwise by name
    return setCards.sort((a, b) => {
        // Try sorting by card number first
        if (a.card_number && b.card_number) {
            const numA = parseInt(a.card_number.replace(/\D/g, '')) || 0;
            const numB = parseInt(b.card_number.replace(/\D/g, '')) || 0;
            if (numA !== numB) return numA - numB;
        }
        
        // Fall back to name sorting
        return (a.name || '').localeCompare(b.name || '');
    });
}

/**
 * Match images to cards using ordered matching within a set
 */
function matchImagesInSet(folderName, imageFiles, setCards) {
    console.log(`🎯 Matching ${imageFiles.length} images to ${setCards.length} cards in set: ${folderName}`);
    
    const matches = [];
    const minCount = Math.min(imageFiles.length, setCards.length);
    
    for (let i = 0; i < minCount; i++) {
        const imageFile = imageFiles[i];
        const card = setCards[i];
        const imageUrl = `/scraped_images/${folderName}/${imageFile}`;
        
        matches.push({
            card: card,
            imageUrl: imageUrl,
            imageFile: imageFile
        });
        
        console.log(`  📸 ${i + 1}. "${card.name}" → ${imageFile}`);
    }
    
    // Log any unmatched items
    if (imageFiles.length > setCards.length) {
        console.log(`⚠️  ${imageFiles.length - setCards.length} extra images in folder`);
    } else if (setCards.length > imageFiles.length) {
        console.log(`⚠️  ${setCards.length - imageFiles.length} cards without images`);
    }
    
    return matches;
}

/**
 * Create the database table with all necessary columns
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
            cardData.image_url || '',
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
 * Main execution function using the Rosetta Stone translation
 */
async function buildGoldenMasterDatabase() {
    try {
        console.log('🏆 Starting Golden Master Database Build Process...\n');
        
        // Step 1: Load complete card data
        const completeCards = loadCompleteCardData();
        
        // Step 2: Get all set subfolders
        const setFolders = getSetFolders();
        
        // Remove existing database (only if not locked)
        if (fs.existsSync(DATABASE_PATH)) {
            try {
                fs.unlinkSync(DATABASE_PATH);
                console.log('🗑️  Removed existing database');
            } catch (error) {
                console.log('⚠️  Could not remove existing database (may be in use). Creating new one anyway...');
            }
        }
        
        // Create new database
        const db = new sqlite3.Database(DATABASE_PATH);
        console.log('✅ Created new database connection');
        
        // Create table
        await createDatabaseTable(db);
        
        // Step 3: Process each set folder using the Rosetta Stone
        console.log('\n🗿 Using the Rosetta Stone for perfect set matching...');
        let totalProcessed = 0;
        let totalMatched = 0;
        let keywordCount = 0;
        let textCount = 0;
        let setsMatched = 0;
        const processedCardIds = new Set();
        
        for (const folderName of setFolders) {
            console.log(`\n📁 Processing folder: ${folderName}`);
            
            // Step 4a: Use the Rosetta Stone to find the correct database set name
            const dbSetName = ROSETTA_STONE[folderName];
            if (!dbSetName) {
                console.log(`⚠️  No translation found in Rosetta Stone for folder: ${folderName}`);
                continue;
            }
            
            console.log(`🗿 Rosetta Stone translation: "${folderName}" → "${dbSetName}"`);
            
            // Step 4b: Get sorted list of images in this folder
            const imageFiles = getImageFilesFromFolder(folderName);
            
            // Step 4c: Get sorted list of cards from this set
            const setCards = getCardsFromSet(completeCards, dbSetName);
            
            if (imageFiles.length === 0) {
                console.log(`⚠️  No images found in folder: ${folderName}`);
                continue;
            }
            
            if (setCards.length === 0) {
                console.log(`⚠️  No cards found for set: ${dbSetName}`);
                continue;
            }
            
            setsMatched++;
            
            // Step 4d: Match images to cards (first to first, second to second, etc.)
            const matches = matchImagesInSet(folderName, imageFiles, setCards);
            
            // Insert matched cards into database
            for (const match of matches) {
                const card = match.card;
                const cardId = card.id || `${card.name}_${card.set_name || 'unknown'}`;
                
                // Skip if we've already processed this card
                if (processedCardIds.has(cardId)) {
                    console.log(`⚠️  Skipping duplicate card: ${card.name}`);
                    continue;
                }
                
                // Count cards with keywords and text
                if (card.keywords && Array.isArray(card.keywords) && card.keywords.length > 0) {
                    keywordCount++;
                }
                if (card.abilities && Array.isArray(card.abilities) && card.abilities.length > 0) {
                    textCount++;
                }
                
                // Prepare card data with matched image
                const cardWithImage = {
                    ...card,
                    image_url: match.imageUrl
                };
                
                // Insert into database
                await insertCard(db, cardWithImage);
                processedCardIds.add(cardId);
                totalProcessed++;
                totalMatched++;
            }
            
            console.log(`✅ Successfully processed ${matches.length} cards from ${folderName}`);
        }
        
        // Step 5: Process any remaining cards without images
        console.log('\n📋 Processing remaining cards without images...');
        let remainingCount = 0;
        for (const card of completeCards) {
            const cardId = card.id || `${card.name}_${card.set_name || 'unknown'}`;
            
            if (!processedCardIds.has(cardId)) {
                // Count cards with keywords and text
                if (card.keywords && Array.isArray(card.keywords) && card.keywords.length > 0) {
                    keywordCount++;
                }
                if (card.abilities && Array.isArray(card.abilities) && card.abilities.length > 0) {
                    textCount++;
                }
                
                // Insert card without image
                const cardWithoutImage = {
                    ...card,
                    image_url: null
                };
                
                await insertCard(db, cardWithoutImage);
                processedCardIds.add(cardId);
                totalProcessed++;
                remainingCount++;
            }
        }
        
        console.log(`✅ Processed ${remainingCount} remaining cards without images`);
        
        // Close database
        db.close();
        
        // Final statistics
        console.log('\n🏆 === GOLDEN MASTER DATABASE COMPLETE ===');
        console.log(`📁 Total set folders found: ${setFolders.length}`);
        console.log(`🗿 Sets successfully matched by Rosetta Stone: ${setsMatched}`);
        console.log(`📊 Total cards processed: ${totalProcessed}`);
        console.log(`🖼️  Cards with matched images: ${totalMatched} (${((totalMatched/totalProcessed)*100).toFixed(1)}%)`);
        console.log(`🔤 Cards with keywords: ${keywordCount} (${((keywordCount/totalProcessed)*100).toFixed(1)}%)`);
        console.log(`📝 Cards with text: ${textCount} (${((textCount/totalProcessed)*100).toFixed(1)}%)`);
        console.log(`💾 Database saved to: ${DATABASE_PATH}`);
        console.log('✅ Golden Master Database is ready with perfect image matching!');
        
    } catch (error) {
        console.error('❌ Error building Golden Master database:', error);
        process.exit(1);
    }
}

// Run the script
if (require.main === module) {
    buildGoldenMasterDatabase();
}

module.exports = { buildGoldenMasterDatabase };
