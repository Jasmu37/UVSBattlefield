const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Create Express application
const app = express();
const PORT = 3000;

// Parse JSON bodies
app.use(express.json());

// Connect to the SQLite database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('Error connecting to database:', err.message);
    } else {
        console.log('Connected to the cards database');
    }
});

// Enable CORS for cross-origin requests
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept');
    next();
});

// Add request logging middleware
app.use((req, res, next) => {
    console.log(`📥 ${req.method} ${req.url}`);
    next();
});

// Serve all static files from the builder directory
app.use(express.static(__dirname));

// Serve static files from the combined_images folder
app.use('/combined_images', express.static(path.join(__dirname, 'combined_images')));

// Serve static files from scraped_images folder
app.use('/scraped_images', express.static(path.join(__dirname, 'scraped_images')));

// Serve static files from final_images folder (our processed images)
app.use('/final_images', express.static(path.join(__dirname, 'final_images')));

// Serve game mode files
app.use('/game_mode', express.static('game_mode'));

// Serve src folder (contains character database and other source files)
app.use('/src', express.static(path.join(__dirname, 'src')));

// Test route to verify server is working
app.get('/test', (req, res) => {
    res.json({ message: 'Server is working!', timestamp: new Date().toISOString() });
});

// Simple test route
app.get('/hello', (req, res) => {
    res.send('Hello! Server is running.');
});

// Test route to verify character database file access
app.get('/test-char-db', (req, res) => {
    const fs = require('fs');
    const filePath = path.join(__dirname, 'src', 'complete_character_database.json');
    
    console.log('🔍 Testing character database file access...');
    console.log('📁 Looking for file at:', filePath);
    
    if (fs.existsSync(filePath)) {
        console.log('✅ File exists!');
        try {
            const stats = fs.statSync(filePath);
            res.json({ 
                success: true, 
                message: 'Character database file found!',
                filePath: filePath,
                fileSize: stats.size,
                lastModified: stats.mtime
            });
        } catch (error) {
            console.error('❌ Error reading file stats:', error);
            res.status(500).json({ success: false, error: 'Could not read file stats' });
        }
    } else {
        console.log('❌ File does not exist!');
        res.status(404).json({ 
            success: false, 
            message: 'Character database file not found!',
            searchedPath: filePath
        });
    }
});

// GET endpoint to retrieve cards with pagination
app.get('/api/cards', (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const pageSize = parseInt(req.query.pageSize) || 100;
    const offset = (page - 1) * pageSize;
    
    console.log(`GET /api/cards - Fetching page ${page} (${pageSize} cards per page, offset: ${offset})`);
    
    // First, get the total count
    const countQuery = 'SELECT COUNT(*) as total FROM cards';
    
    db.get(countQuery, [], (err, countResult) => {
        if (err) {
            console.error('Error counting cards:', err.message);
            res.status(500).json({ 
                error: 'Database error', 
                message: err.message 
            });
            return;
        }
        
        const totalCards = countResult.total;
        const totalPages = Math.ceil(totalCards / pageSize);
        
        // Now get the paginated results
        const query = 'SELECT * FROM cards ORDER BY name LIMIT ? OFFSET ?';
        
        db.all(query, [pageSize, offset], (err, rows) => {
        if (err) {
            console.error('Error fetching cards:', err.message);
                res.status(500).json({ 
                    error: 'Database error', 
                    message: err.message 
                });
            } else {
                console.log(`Successfully fetched ${rows.length} cards (page ${page}/${totalPages})`);
                res.json({
                    success: true,
                    page: page,
                    pageSize: pageSize,
                    totalCards: totalCards,
                    totalPages: totalPages,
                    count: rows.length,
                    hasNextPage: page < totalPages,
                    hasPreviousPage: page > 1,
                    cards: rows
                });
            }
        });
    });
});

// POST endpoint for on-demand deck data loading (NEW CRITICAL ENDPOINT)
app.post('/api/get-deck-data', (req, res) => {
    console.log('📥 POST /api/get-deck-data - On-demand deck data request');
    
    try {
        const { cardIds } = req.body;
        
        if (!cardIds || !Array.isArray(cardIds)) {
            return res.status(400).json({
                success: false,
                error: 'cardIds array is required'
            });
        }
        
        if (cardIds.length === 0) {
            return res.json({
                success: true,
                count: 0,
                cards: []
            });
        }
        
        console.log(`🎯 Fetching data for ${cardIds.length} specific cards (from both decks combined):`, cardIds.slice(0, 5), cardIds.length > 5 ? `... and ${cardIds.length - 5} more` : '');
        
        // Create SQL query with placeholders for the specific card IDs
        const placeholders = cardIds.map(() => '?').join(',');
        const query = `
            SELECT id, name, type, set_name, card_number, difficulty, control, 
                   block_modifier, speed, damage, text, keywords, 
                   vitality, hand_size, image_url
            FROM cards 
            WHERE id IN (${placeholders})
        `;
        
        // Execute the targeted SQL query using standard db.all approach
        db.all(query, cardIds, (err, rows) => {
            if (err) {
                console.error('❌ Database error in /api/get-deck-data:', err);
                return res.status(500).json({
                    success: false,
                    error: err.message
                });
            }
            
            // Ensure rows is an array
            const rowsArray = Array.isArray(rows) ? rows : [];
        
            console.log(`✅ Found ${rowsArray.length}/${cardIds.length} cards in database`);
            console.log(`📊 Efficiency gain: Loading ${rowsArray.length} cards instead of 10,357 total (${((1 - rowsArray.length/10357) * 100).toFixed(1)}% reduction!)`);
            
            // Log any missing cards for debugging
            const foundIds = rowsArray.map(row => row.id);
            const missingIds = cardIds.filter(id => !foundIds.includes(id));
            if (missingIds.length > 0) {
                console.warn(`⚠️ Missing cards:`, missingIds);
            }
            
            res.json({
                success: true,
                count: rowsArray.length,
                cards: rowsArray,
                requested: cardIds.length,
                missing: missingIds
            });
        });
        
    } catch (error) {
        console.error('❌ Error in /api/get-deck-data:', error);
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// GET endpoint for searching cards
app.get('/api/search', (req, res) => {
    const query = req.query.q;
    
    if (!query || query.trim() === '') {
        return res.status(400).json({
            error: 'Missing search query',
            message: 'Please provide a search query (e.g., /api/search?q=fireball)'
        });
    }
    
    console.log(`GET /api/search - Searching for: "${query}"`);
    
    // Search in multiple fields: name, text, type, set_name
    const searchQuery = `
        SELECT * FROM cards 
        WHERE (
            name LIKE ? OR 
            text LIKE ? OR 
            type LIKE ? OR 
            set_name LIKE ? OR
            keywords LIKE ?
        )
        AND image_url IS NOT NULL 
        AND (image_url LIKE '/scraped_images/%' OR image_url LIKE 'final_images/%')
        ORDER BY name
        LIMIT 200
    `;
    
    const searchTerm = `%${query}%`;
    const params = [searchTerm, searchTerm, searchTerm, searchTerm, searchTerm];
    
    db.all(searchQuery, params, (err, rows) => {
        if (err) {
            console.error('Database error during search:', err);
            res.status(500).json({ 
                error: 'Database error', 
                message: err.message 
            });
        } else {
            console.log(`✅ Search completed - Found ${rows.length} matching cards`);
            res.json({
                success: true,
                query: query,
                count: rows.length,
                cards: rows
            });
        }
    });
});

// GET endpoint to retrieve compatible cards based on symbols
app.get('/api/compatible', (req, res) => {
    const symbols = req.query.symbols;
    
    if (!symbols) {
        return res.status(400).json({
            error: 'Missing symbols parameter',
            message: 'Please provide symbols as query parameter (e.g., /api/compatible?symbols=air,fire)'
        });
    }
    
    console.log(`GET /api/compatible - Fetching cards compatible with symbols: ${symbols}`);
    
    // Split symbols by comma and clean them
    const symbolList = symbols.split(',').map(s => s.trim().toLowerCase()).filter(s => s.length > 0);
    
    if (symbolList.length === 0) {
        return res.status(400).json({
            error: 'Invalid symbols parameter',
            message: 'Please provide valid symbols separated by commas'
        });
    }
    
    // Build the query to find cards with any of the provided symbols
    const placeholders = symbolList.map(() => 'LOWER(symbols) LIKE ?').join(' OR ');
    const query = `SELECT * FROM cards WHERE ${placeholders} ORDER BY name`;
    
    // Create the parameters for the query (add % for LIKE matching)
    const params = symbolList.map(symbol => `%${symbol}%`);
    
    db.all(query, params, (err, rows) => {
        if (err) {
            console.error('Error fetching compatible cards:', err.message);
            res.status(500).json({ 
                error: 'Database error', 
                message: err.message 
            });
        } else {
            console.log(`Successfully fetched ${rows.length} compatible cards for symbols: ${symbolList.join(', ')}`);
            res.json({
                success: true,
                symbols: symbolList,
                count: rows.length,
                cards: rows
            });
        }
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'OK', 
        message: 'UVS Cards API is running',
        timestamp: new Date().toISOString()
    });
});

// POST endpoint to export a deck for the game mode
app.post('/api/export-deck', (req, res) => {
    console.log('POST /api/export-deck - Exporting deck for game mode...');
    
    const { deckName, characterCard, deckCards } = req.body;
    
    if (!deckName || !characterCard || !deckCards) {
        return res.status(400).json({
            error: 'Missing required parameters',
            message: 'Please provide deckName, characterCard, and deckCards'
        });
    }
    
    try {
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
        
        console.log(`✅ Deck exported: ${deckFileName}`);
        console.log(`📊 Deck stats: ${gameDeck.foundations.length} foundations, ${gameDeck.attacks.length} attacks, ${gameDeck.actions.length} actions, ${gameDeck.assets.length} assets`);
        
        res.json({
            success: true,
            message: 'Deck exported successfully',
            deckName: deckName,
            fileName: deckFileName,
            stats: {
                character: gameDeck.character.length,
                foundations: gameDeck.foundations.length,
                attacks: gameDeck.attacks.length,
                actions: gameDeck.actions.length,
                assets: gameDeck.assets.length
            }
        });
        
    } catch (error) {
        console.error('❌ Error exporting deck:', error.message);
        res.status(500).json({
            error: 'Export failed',
            message: error.message
        });
    }
});

// GET endpoint to list available game decks
app.get('/api/game-decks', (req, res) => {
    console.log('GET /api/game-decks - Listing available game decks...');
    
    try {
        const gameDecksDir = path.join(__dirname, 'game_decks');
        
        if (!fs.existsSync(gameDecksDir)) {
            return res.json({
                success: true,
                decks: []
            });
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
                    character: deckData.character[0]?.name || 'Unknown',
                    totalCards: (deckData.foundations?.length || 0) + 
                               (deckData.attacks?.length || 0) + 
                               (deckData.actions?.length || 0) + 
                               (deckData.assets?.length || 0),
                    created: stats.mtime
                };
            });
        
        console.log(`✅ Found ${deckFiles.length} game decks`);
        
        res.json({
            success: true,
            decks: deckFiles
        });
        
    } catch (error) {
        console.error('❌ Error listing game decks:', error.message);
        res.status(500).json({
            error: 'Failed to list decks',
            message: error.message
        });
    }
});

// Get individual deck by name
app.get('/api/game-decks/:deckName', (req, res) => {
    const deckName = req.params.deckName;
    console.log(`GET /api/game-decks/${deckName} - Loading deck...`);
    
    try {
        const gameDecksDir = path.join(__dirname, 'game_decks');
        const deckFilePath = path.join(gameDecksDir, deckName);
        
        if (!fs.existsSync(deckFilePath)) {
            return res.status(404).json({
                success: false,
                error: 'Deck not found',
                message: `Deck file ${deckName} does not exist`
            });
        }
        
        const deckData = JSON.parse(fs.readFileSync(deckFilePath, 'utf8'));
        
        res.json({
            success: true,
            deck: deckData
        });
        
    } catch (error) {
        console.error(`❌ Error loading deck ${deckName}:`, error.message);
        res.status(500).json({
            success: false,
            error: 'Failed to load deck',
            message: error.message
        });
    }
});

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        message: 'UVS Cards API',
        endpoints: {
            '/api/cards': 'GET - Retrieve all cards',
            '/api/compatible': 'GET - Retrieve compatible cards (e.g., /api/compatible?symbols=air,fire)',
            '/api/health': 'GET - Health check'
        }
    });
});

// Start the server
app.listen(PORT, () => {
    console.log(`🚀 UVS Cards API server running on http://localhost:${PORT}`);
    console.log(`📊 Database: cards.db`);
    console.log(`🔗 API endpoint: http://localhost:${PORT}/api/cards`);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\n🛑 Shutting down server...');
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('Database connection closed');
        }
        process.exit(0);
    });
});


this  