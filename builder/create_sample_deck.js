const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DATABASE_PATH = path.join(__dirname, 'cards.db');
const GAME_DECKS_DIR = path.join(__dirname, 'game_decks');

async function createSampleDeck() {
    console.log('🃏 Creating Sample Deck (60 cards)');
    console.log('==================================');
    console.log('Target: 30 Foundations, 20 Attacks, 5 Assets, 5 Actions');
    
    const db = new sqlite3.Database(DATABASE_PATH);
    
    try {
        // Get a random character
        console.log('\n👤 Finding a character...');
        const character = await new Promise((resolve, reject) => {
            db.get(
                `SELECT * FROM cards 
                 WHERE type LIKE '%Character%' 
                 AND image_url IS NOT NULL 
                 AND (image_url LIKE '/scraped_images/%' OR image_url LIKE 'final_images/%')
                 ORDER BY RANDOM() 
                 LIMIT 1`,
                (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                }
            );
        });
        
        if (!character) {
            throw new Error('No character found');
        }
        
        console.log(`✅ Selected character: ${character.name} (${character.set_name})`);
        
        // Get character's symbols for compatibility
        const characterSymbols = character.symbols ? character.symbols.split(',').map(s => s.trim()) : [];
        console.log(`🔗 Character symbols: ${characterSymbols.join(', ') || 'None'}`);
        
        // Build symbol condition for SQL
        let symbolCondition = '';
        if (characterSymbols.length > 0) {
            const symbolConditions = characterSymbols.map(symbol => `symbols LIKE '%${symbol}%'`);
            symbolCondition = `AND (${symbolConditions.join(' OR ')})`;
        }
        
        // Get 30 Foundations
        console.log('\n🏗️  Finding 30 Foundations...');
        const foundations = await new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM cards 
                 WHERE type LIKE '%Foundation%' 
                 AND image_url IS NOT NULL 
                 AND (image_url LIKE '/scraped_images/%' OR image_url LIKE 'final_images/%')
                 ${symbolCondition}
                 ORDER BY RANDOM() 
                 LIMIT 30`,
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
        
        console.log(`✅ Found ${foundations.length} foundations`);
        
        // Get 20 Attacks
        console.log('\n⚔️  Finding 20 Attacks...');
        const attacks = await new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM cards 
                 WHERE type LIKE '%Attack%' 
                 AND image_url IS NOT NULL 
                 AND (image_url LIKE '/scraped_images/%' OR image_url LIKE 'final_images/%')
                 ${symbolCondition}
                 ORDER BY RANDOM() 
                 LIMIT 20`,
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
        
        console.log(`✅ Found ${attacks.length} attacks`);
        
        // Get 5 Assets
        console.log('\n💎 Finding 5 Assets...');
        const assets = await new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM cards 
                 WHERE type LIKE '%Asset%' 
                 AND image_url IS NOT NULL 
                 AND (image_url LIKE '/scraped_images/%' OR image_url LIKE 'final_images/%')
                 ${symbolCondition}
                 ORDER BY RANDOM() 
                 LIMIT 5`,
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
        
        console.log(`✅ Found ${assets.length} assets`);
        
        // Get 5 Actions
        console.log('\n🎯 Finding 5 Actions...');
        const actions = await new Promise((resolve, reject) => {
            db.all(
                `SELECT * FROM cards 
                 WHERE type LIKE '%Action%' 
                 AND image_url IS NOT NULL 
                 AND (image_url LIKE '/scraped_images/%' OR image_url LIKE 'final_images/%')
                 ${symbolCondition}
                 ORDER BY RANDOM() 
                 LIMIT 5`,
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });
        
        console.log(`✅ Found ${actions.length} actions`);
        
        // Combine all deck cards
        const allDeckCards = [...foundations, ...attacks, ...assets, ...actions];
        
        // Create the deck structure (matching server's expected format)
        const deckData = {
            name: `Sample_${character.name}_Deck_${new Date().toISOString().split('T')[0]}`,
            character: [{
                id: character.id,
                name: character.name,
                type: character.type,
                text: character.text,
                image_url: character.image_url,
                set_name: character.set_name,
                card_number: character.card_number,
                symbols: character.symbols,
                vitality: character.vitality,
                hand_size: character.hand_size,
                damage: character.damage,
                speed: character.speed,
                attack_zone: character.attack_zone,
                block_modifier: character.block_modifier,
                block_zone: character.block_zone,
                difficulty: character.difficulty,
                control: character.control,
                enhances: character.enhances,
                responses: character.responses,
                static_abilities: character.static_abilities
            }],
            foundations: foundations.map(card => ({
                id: card.id,
                name: card.name,
                type: card.type,
                text: card.text,
                image_url: card.image_url,
                set_name: card.set_name,
                card_number: card.card_number,
                symbols: card.symbols,
                vitality: card.vitality,
                hand_size: card.hand_size,
                damage: card.damage,
                speed: card.speed,
                attack_zone: card.attack_zone,
                block_modifier: card.block_modifier,
                block_zone: card.block_zone,
                difficulty: card.difficulty,
                control: card.control,
                enhances: card.enhances,
                responses: card.responses,
                static_abilities: card.static_abilities
            })),
            attacks: attacks.map(card => ({
                id: card.id,
                name: card.name,
                type: card.type,
                text: card.text,
                image_url: card.image_url,
                set_name: card.set_name,
                card_number: card.card_number,
                symbols: card.symbols,
                vitality: card.vitality,
                hand_size: card.hand_size,
                damage: card.damage,
                speed: card.speed,
                attack_zone: card.attack_zone,
                block_modifier: card.block_modifier,
                block_zone: card.block_zone,
                difficulty: card.difficulty,
                control: card.control,
                enhances: card.enhances,
                responses: card.responses,
                static_abilities: card.static_abilities
            })),
            actions: actions.map(card => ({
                id: card.id,
                name: card.name,
                type: card.type,
                text: card.text,
                image_url: card.image_url,
                set_name: card.set_name,
                card_number: card.card_number,
                symbols: card.symbols,
                vitality: card.vitality,
                hand_size: card.hand_size,
                damage: card.damage,
                speed: card.speed,
                attack_zone: card.attack_zone,
                block_modifier: card.block_modifier,
                block_zone: card.block_zone,
                difficulty: card.difficulty,
                control: card.control,
                enhances: card.enhances,
                responses: card.responses,
                static_abilities: card.static_abilities
            })),
            assets: assets.map(card => ({
                id: card.id,
                name: card.name,
                type: card.type,
                text: card.text,
                image_url: card.image_url,
                set_name: card.set_name,
                card_number: card.card_number,
                symbols: card.symbols,
                vitality: card.vitality,
                hand_size: card.hand_size,
                damage: card.damage,
                speed: card.speed,
                attack_zone: card.attack_zone,
                block_modifier: card.block_modifier,
                block_zone: card.block_zone,
                difficulty: card.difficulty,
                control: card.control,
                enhances: card.enhances,
                responses: card.responses,
                static_abilities: card.static_abilities
            }))
        };
        
        // Save to game_decks folder
        const deckFileName = `${deckData.name.replace(/[^a-zA-Z0-9]/g, '_')}_deck.json`;
        const deckFilePath = path.join(GAME_DECKS_DIR, deckFileName);
        
        // Ensure game_decks directory exists
        if (!fs.existsSync(GAME_DECKS_DIR)) {
            fs.mkdirSync(GAME_DECKS_DIR, { recursive: true });
        }
        
        fs.writeFileSync(deckFilePath, JSON.stringify(deckData, null, 2));
        
        // Summary
        console.log('\n📊 Sample Deck Created Successfully!');
        console.log('===================================');
        console.log(`📁 File: ${deckFileName}`);
        console.log(`👤 Character: ${character.name}`);
        console.log(`🏗️  Foundations: ${foundations.length}`);
        console.log(`⚔️  Attacks: ${attacks.length}`);
        console.log(`💎 Assets: ${assets.length}`);
        console.log(`🎯 Actions: ${actions.length}`);
        console.log(`📦 Total Cards: ${allDeckCards.length}`);
        console.log(`🔗 Symbols: ${characterSymbols.join(', ') || 'Universal'}`);
        
        console.log('\n🚀 Ready to test!');
        console.log('1. Start server: node server.js');
        console.log('2. Open deckbuilder: http://localhost:3000/deckbuilder.html');
        console.log('3. The sample deck will be available in the launcher!');
        
    } catch (error) {
        console.error('❌ Error creating sample deck:', error);
    } finally {
        db.close();
    }
}

createSampleDeck();
