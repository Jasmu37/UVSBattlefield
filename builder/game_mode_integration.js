const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🎮 Creating UVS Game Mode Integration...');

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

// Function to get card details from database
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

// Function to create a sample deck for testing
async function createSampleDeck() {
    try {
        console.log('🎴 Creating sample deck for testing...');
        
        // Get a character card
        const characterQuery = `
            SELECT * FROM cards 
            WHERE type = 'Character' 
            AND image_url LIKE '/scraped_images/%'
            ORDER BY RANDOM() 
            LIMIT 1
        `;
        
        const character = await new Promise((resolve, reject) => {
            db.get(characterQuery, (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
        
        if (!character) {
            throw new Error('No character cards found in database');
        }
        
        // Get foundation cards
        const foundationQuery = `
            SELECT * FROM cards 
            WHERE type = 'Foundation' 
            AND image_url LIKE '/scraped_images/%'
            ORDER BY RANDOM() 
            LIMIT 20
        `;
        
        const foundations = await new Promise((resolve, reject) => {
            db.all(foundationQuery, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Get attack cards
        const attackQuery = `
            SELECT * FROM cards 
            WHERE type = 'Attack' 
            AND image_url LIKE '/scraped_images/%'
            ORDER BY RANDOM() 
            LIMIT 15
        `;
        
        const attacks = await new Promise((resolve, reject) => {
            db.all(attackQuery, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Get action cards
        const actionQuery = `
            SELECT * FROM cards 
            WHERE type = 'Action' 
            AND image_url LIKE '/scraped_images/%'
            ORDER BY RANDOM() 
            LIMIT 10
        `;
        
        const actions = await new Promise((resolve, reject) => {
            db.all(actionQuery, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Get asset cards
        const assetQuery = `
            SELECT * FROM cards 
            WHERE type = 'Asset' 
            AND image_url LIKE '/scraped_images/%'
            ORDER BY RANDOM() 
            LIMIT 5
        `;
        
        const assets = await new Promise((resolve, reject) => {
            db.all(assetQuery, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        // Combine all cards
        const allCards = [...foundations, ...attacks, ...actions, ...assets];
        
        // Export the deck
        const deckPath = await exportDeckForGame(
            `Sample_${character.name.replace(/[^a-zA-Z0-9]/g, '_')}_Deck`,
            character,
            allCards
        );
        
        console.log(`✅ Sample deck created: ${deckPath}`);
        
        return {
            character: character,
            deck: allCards,
            path: deckPath
        };
        
    } catch (error) {
        console.error('❌ Error creating sample deck:', error.message);
        throw error;
    }
}

// Function to list available game decks
function listGameDecks() {
    const gameDecksDir = path.join(__dirname, 'game_decks');
    
    if (!fs.existsSync(gameDecksDir)) {
        console.log('📁 No game decks directory found');
        return [];
    }
    
    const deckFiles = fs.readdirSync(gameDecksDir)
        .filter(file => file.endsWith('_deck.json'))
        .map(file => {
            const filePath = path.join(gameDecksDir, file);
            const stats = fs.statSync(filePath);
            const deckData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            
            return {
                name: deckData.name,
                filename: file,
                path: filePath,
                character: deckData.character[0]?.name || 'Unknown',
                totalCards: (deckData.foundations?.length || 0) + 
                           (deckData.attacks?.length || 0) + 
                           (deckData.actions?.length || 0) + 
                           (deckData.assets?.length || 0),
                created: stats.mtime
            };
        });
    
    return deckFiles;
}

// Function to create game mode HTML with deck integration
function createGameModeHTML() {
    const gameDecks = listGameDecks();
    
    const htmlTemplate = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>UVS Battlefield - Game Mode</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background: #1a1a1a;
            color: #fff;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .deck-selection {
            background: #2a2a2a;
            padding: 20px;
            border-radius: 10px;
            margin-bottom: 20px;
        }
        .deck-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        .deck-card {
            background: #3a3a3a;
            padding: 15px;
            border-radius: 8px;
            cursor: pointer;
            transition: background 0.3s;
        }
        .deck-card:hover {
            background: #4a4a4a;
        }
        .deck-card.selected {
            background: #0066cc;
        }
        .deck-name {
            font-size: 18px;
            font-weight: bold;
            margin-bottom: 10px;
        }
        .deck-info {
            font-size: 14px;
            color: #ccc;
        }
        .start-game-btn {
            background: #0066cc;
            color: white;
            border: none;
            padding: 15px 30px;
            border-radius: 8px;
            font-size: 16px;
            cursor: pointer;
            margin-top: 20px;
        }
        .start-game-btn:hover {
            background: #0055aa;
        }
        .start-game-btn:disabled {
            background: #555;
            cursor: not-allowed;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🎮 UVS Battlefield - Game Mode</h1>
            <p>Select a deck to start playing!</p>
        </div>
        
        <div class="deck-selection">
            <h2>Available Decks</h2>
            <div class="deck-grid" id="deck-grid">
                ${gameDecks.map(deck => `
                    <div class="deck-card" data-deck="${deck.filename}">
                        <div class="deck-name">${deck.name}</div>
                        <div class="deck-info">
                            <div>Character: ${deck.character}</div>
                            <div>Total Cards: ${deck.totalCards}</div>
                            <div>Created: ${deck.created.toLocaleDateString()}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            
            <button class="start-game-btn" id="start-game-btn" disabled>
                Start Game with Selected Deck
            </button>
        </div>
    </div>

    <script>
        let selectedDeck = null;
        
        // Deck selection
        document.querySelectorAll('.deck-card').forEach(card => {
            card.addEventListener('click', () => {
                // Remove previous selection
                document.querySelectorAll('.deck-card').forEach(c => c.classList.remove('selected'));
                
                // Select this deck
                card.classList.add('selected');
                selectedDeck = card.dataset.deck;
                
                // Enable start button
                document.getElementById('start-game-btn').disabled = false;
            });
        });
        
        // Start game
        document.getElementById('start-game-btn').addEventListener('click', () => {
            if (selectedDeck) {
                // Load the game mode with selected deck
                window.location.href = \`game_mode.html?deck=\${selectedDeck}\`;
            }
        });
    </script>
</body>
</html>`;
    
    const htmlPath = path.join(__dirname, 'game_mode_launcher.html');
    fs.writeFileSync(htmlPath, htmlTemplate);
    
    console.log(`✅ Game mode launcher created: ${htmlPath}`);
    return htmlPath;
}

// Main function
async function main() {
    try {
        console.log('🎮 Setting up UVS Game Mode Integration...');
        
        // Create a sample deck for testing
        await createSampleDeck();
        
        // Create game mode launcher
        createGameModeHTML();
        
        // List available decks
        const decks = listGameDecks();
        console.log('\n📋 Available game decks:');
        decks.forEach(deck => {
            console.log(`   - ${deck.name} (${deck.character}) - ${deck.totalCards} cards`);
        });
        
        console.log('\n✅ Game mode integration complete!');
        console.log('🎮 You can now:');
        console.log('   1. Open game_mode_launcher.html to select a deck');
        console.log('   2. Export decks from your deck builder');
        console.log('   3. Play UVS with your custom decks!');
        
    } catch (error) {
        console.error('❌ Error setting up game mode integration:', error.message);
    } finally {
        db.close();
    }
}

// Run the main function
main();


