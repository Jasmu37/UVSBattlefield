/**
 * Golden Master Database Builder
 * 
 * This script creates the definitive cards.db database by:
 * 1. Reading complete card data from complete_card_database.json
 * 2. Using organized folder structure to match images by set
 * 3. Performing ordered matching within each set folder
 * 4. Building a complete cards.db with full rules text AND correct image paths
 */

const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🏗️  === GOLDEN MASTER DATABASE BUILDER ===');
console.log('📊 Building the definitive cards.db using organized folder structure');

// File paths
const COMPLETE_CARD_DATABASE = path.join(__dirname, '..', 'src', 'complete_card_database.json');
const SCRAPED_IMAGES_DIR = path.join(__dirname, 'scraped_images');
const DATABASE_PATH = path.join(__dirname, 'cards.db');

// Definitive set name translation map (folder name -> database set name)
const SET_NAME_TRANSLATION = {
    // Core sets
    'street_fighter': 'Street Fighter',
    'soul_calibur': 'Soul Calibur',
    'tekken': 'Tekken',
    'darkstalkers': 'Darkstalkers',
    'mega_man': 'Mega Man',
    'red_horizon': 'Red Horizon',
    'high_stakes': 'High Stakes',
    'crimson_crusade': 'Crimson Crusade',
    'shadowar': 'Shadowar',
    'world_championship': 'World Championship',
    
    // Promo sets
    'street_fighter_promos': 'Street Fighter Promos',
    'soul_calibur_promos': 'Soul Calibur Promos',
    'tekken_promos': 'Tekken Promos',
    'darkstalkers_promos': 'Darkstalkers Promos',
    'mega_man_promos': 'Mega Man Promos',
    'red_horizon_promos': 'Red Horizon Promos',
    'high_stakes_promos': 'High Stakes Promos',
    'crimson_crusade_promos': 'Crimson Crusade Promos',
    'shadowar_promos': 'Shadowar Promos',
    'world_championship_promos': 'World Championship Promos',
    
    // Special sets
    'demo_deck': 'Demo Deck',
    'starter_deck': 'Starter Deck',
    'tournament_pack': 'Tournament Pack',
    'convention_promos': 'Convention Promos',
    'online_promos': 'Online Promos',
    'judge_promos': 'Judge Promos',
    'special_edition': 'Special Edition',
    
    // Add more mappings as needed
};

/**
 * Get all set subfolders from scraped_images directory
 */
function getSetFolders() {
    console.log('📁 Getting set subfolders...');
    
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
    const setCards = allCards.filter(card => {
        // Try exact match first
        if (card.set_name === setName) return true;
        
        // Try case-insensitive match
        if (card.set_name && card.set_name.toLowerCase() === setName.toLowerCase()) return true;
        
        // Try partial matches for variations
        if (card.set_name && setName) {
            const cardSetLower = card.set_name.toLowerCase();
            const targetSetLower = setName.toLowerCase();
            
            // Check if one contains the other
            if (cardSetLower.includes(targetSetLower) || targetSetLower.includes(cardSetLower)) {
                return true;
            }
        }
        
        return false;
    });
    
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
            symbols TEXT,
            multiple INTEGER,
            enhance_symbols TEXT,
            enhance_text TEXT,
            response_symbols TEXT,
            response_text TEXT,
            form_symbols TEXT,
            form_text TEXT,
            static_ability TEXT,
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
            difficulty, control, symbols, multiple, enhance_symbols, enhance_text,
            response_symbols, response_text, form_symbols, form_text, static_ability
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    
    return new Promise((resolve, reject) => {
        db.run(insertSQL, [
            cardData.id || `${cardData.name}_${cardData.set_name || 'unknown'}`,
            cardData.name || '',
            cardData.type || '',
            cardData.text || cardData.description || cardData.effect || '',
            cardData.keywords || '',
            cardData.set_name || '',
            cardData.card_number || '',
            cardData.rarity || '',
            cardData.symbols || '',
            cardData.image_url || '',
            cardData.vitality || null,
            cardData.hand_size || null,
            cardData.damage || null,
            cardData.speed || null,
            cardData.attack_zone || '',
            cardData.block_modifier || null,
            cardData.block_zone || '',
            cardData.difficulty || null,
            cardData.control || null,
            cardData.resource_symbols || '',
            cardData.multiple || null,
            cardData.enhance_symbols || '',
            cardData.enhance_text || '',
            cardData.response_symbols || '',
            cardData.response_text || '',
            cardData.form_symbols || '',
            cardData.form_text || '',
            cardData.static_ability || ''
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
 * Main execution function using folder-based matching
 */
async function buildMasterDatabase() {
    try {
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
        
        // Step 3: Process each set folder
        console.log('\n🔄 Processing sets using folder-based matching...');
        let totalProcessed = 0;
        let totalMatched = 0;
        let keywordCount = 0;
        let textCount = 0;
        const processedCardIds = new Set();
        
        for (const folderName of setFolders) {
            console.log(`\n📁 Processing folder: ${folderName}`);
            
            // Step 4a: Find corresponding set name in database
            const dbSetName = SET_NAME_TRANSLATION[folderName] || folderName.replace(/_/g, ' ');
            console.log(`🔄 Mapping folder "${folderName}" to set name "${dbSetName}"`);
            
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
                if (card.keywords && card.keywords !== 'None' && card.keywords !== 'N/A') {
                    keywordCount++;
                }
                if (card.text && card.text !== 'None' && card.text !== 'N/A') {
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
            
            console.log(`✅ Processed ${matches.length} cards from ${folderName}`);
        }
        
        // Step 5: Process any remaining cards without images
        console.log('\n📋 Processing remaining cards without images...');
        for (const card of completeCards) {
            const cardId = card.id || `${card.name}_${card.set_name || 'unknown'}`;
            
            if (!processedCardIds.has(cardId)) {
                // Count cards with keywords and text
                if (card.keywords && card.keywords !== 'None' && card.keywords !== 'N/A') {
                    keywordCount++;
                }
                if (card.text && card.text !== 'None' && card.text !== 'N/A') {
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
            }
        }
        
        // Close database
        db.close();
        
        // Final statistics
        console.log('\n🎉 === GOLDEN MASTER DATABASE COMPLETE ===');
        console.log(`📁 Set folders processed: ${setFolders.length}`);
        console.log(`📊 Total cards processed: ${totalProcessed}`);
        console.log(`🖼️  Cards with matched images: ${totalMatched} (${((totalMatched/totalProcessed)*100).toFixed(1)}%)`);
        console.log(`🔤 Cards with keywords: ${keywordCount} (${((keywordCount/totalProcessed)*100).toFixed(1)}%)`);
        console.log(`📝 Cards with text: ${textCount} (${((textCount/totalProcessed)*100).toFixed(1)}%)`);
        console.log(`💾 Database saved to: ${DATABASE_PATH}`);
        console.log('✅ Golden master database is ready with organized folder matching!');
        
    } catch (error) {
        console.error('❌ Error building master database:', error);
        process.exit(1);
    }
}

// Run the script
if (require.main === module) {
    buildMasterDatabase();
}

module.exports = { buildMasterDatabase };
