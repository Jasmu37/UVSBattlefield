const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🎴 Creating Deck Export API...');

// Connect to the database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        return;
    }
    console.log('✅ Connected to cards database');
});

// Function to export a deck for the game mode
async function exportDeckForGame(deckName, characterCard, deckCards) {
    try {
        console.log(`🎴 Exporting deck: ${deckName}`);
        
        // Create game mode deck structure
        const gameDeck = {
            name: deckName,
            character: [characterCard],
            foundations: [],
            attacks: [],
            actions: [],
            assets: []
        };
        
        // Categorize cards by type
        deckCards.forEach(card => {
            switch(card.type) {
                case 'Foundation':
                    gameDeck.foundations.push(card);
                    break;
                case 'Attack':
                    gameDeck.attacks.push(card);
                    break;
                case 'Action':
                    gameDeck.actions.push(card);
                    break;
                case 'Asset':
                    gameDeck.assets.push(card);
                    break;
            }
        });
        
        // Create deck file
        const deckFileName = `${deckName.replace(/[^a-zA-Z0-9]/g, '_')}_deck.json`;
        const deckFilePath = path.join(__dirname, 'game_decks', deckFileName);
        
        // Ensure game_decks directory exists
        const gameDecksDir = path.join(__dirname, 'game_decks');
        if (!fs.existsSync(gameDecksDir)) {
            fs.mkdirSync(gameDecksDir, { recursive: true });
        }
        
        // Write deck file
        fs.writeFileSync(deckFilePath, JSON.stringify(gameDeck, null, 2));
        
        console.log(`✅ Deck exported to: ${deckFilePath}`);
        console.log(`📊 Deck stats:`);
        console.log(`   - Character: ${gameDeck.character.length}`);
        console.log(`   - Foundations: ${gameDeck.foundations.length}`);
        console.log(`   - Attacks: ${gameDeck.attacks.length}`);
        console.log(`   - Actions: ${gameDeck.actions.length}`);
        console.log(`   - Assets: ${gameDeck.assets.length}`);
        
        return deckFilePath;
        
    } catch (error) {
        console.error('❌ Error exporting deck:', error.message);
        throw error;
    }
}

// Function to get card details from database by ID
async function getCardDetails(cardId) {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT * FROM cards 
            WHERE id = ?
        `;
        
        db.get(query, [cardId], (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
}

// Function to get card details from database by name
async function getCardByName(cardName) {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT * FROM cards 
            WHERE name = ?
        `;
        
        db.get(query, [cardName], (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
}

// Export the functions for use in other modules
module.exports = {
    exportDeckForGame,
    getCardDetails,
    getCardByName
};

console.log('✅ Deck Export API ready!');


