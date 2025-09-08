const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

// Function to make a string URL-safe
function makeUrlSafe(str) {
    return str
        .replace(/[^a-zA-Z0-9\s]/g, '') // Remove special characters
        .replace(/\s+/g, '_') // Replace spaces with underscores
        .toLowerCase(); // Convert to lowercase
}

// Function to construct image URL
function constructImageUrl(cardName) {
    const urlSafeName = makeUrlSafe(cardName);
    return `https://uvsultra.com/images/${urlSafeName}.png`;
}

// Main function to process the data
async function processCardData() {
    try {
        console.log('Reading card database from JSON file...');
        
        // Read and parse the JSON file
        const jsonData = fs.readFileSync('../notsureyet/UVSBattlefield/src/complete_card_database.json', 'utf8');
        const cards = JSON.parse(jsonData);
        
        console.log(`Found ${cards.length} cards in the database`);
        
        // Create/connect to SQLite database
        const db = new sqlite3.Database('cards.db');
        
        // Create the cards table if it doesn't exist
        db.serialize(() => {
            db.run(`
                CREATE TABLE IF NOT EXISTS cards (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL,
                    type TEXT,
                    text TEXT,
                    image_url TEXT
                )
            `);
            
            console.log('Created cards table');
            
            // Prepare the insert statement
            const insertStmt = db.prepare(`
                INSERT INTO cards (name, type, text, image_url) 
                VALUES (?, ?, ?, ?)
            `);
            
            let processedCount = 0;
            
            // Process each card
            cards.forEach((card, index) => {
                const cardName = card.name || card.title || 'Unknown Card';
                const cardType = card.type || card.card_type || 'Unknown';
                const cardText = card.text || card.description || card.effect || '';
                const imageUrl = constructImageUrl(cardName);
                
                // Insert the card into the database
                insertStmt.run(cardName, cardType, cardText, imageUrl, (err) => {
                    if (err) {
                        console.error(`Error inserting card ${cardName}:`, err.message);
                    } else {
                        processedCount++;
                        if (processedCount % 100 === 0) {
                            console.log(`Processed ${processedCount} cards...`);
                        }
                    }
                });
            });
            
            // Finalize the prepared statement and close the database
            insertStmt.finalize((err) => {
                if (err) {
                    console.error('Error finalizing statement:', err.message);
                } else {
                    console.log(`Successfully processed ${processedCount} cards`);
                    console.log('Database population complete!');
                    
                    // Close the database connection
                    db.close((err) => {
                        if (err) {
                            console.error('Error closing database:', err.message);
                        } else {
                            console.log('Database connection closed');
                        }
                    });
                }
            });
        });
        
    } catch (error) {
        console.error('Error processing card data:', error.message);
    }
}

// Run the main function
processCardData();
