const sqlite3 = require('sqlite3').verbose();

// Function to check for a specific card from the filename
function checkSpecificCard() {
    try {
        console.log('🔍 Checking for specific cards...');
        
        // Connect to SQLite database
        const db = new sqlite3.Database('cards.db');
        console.log('✅ Database connection successful.');
        
        // Look for cards with card number "024" in SoulCalibur sets
        console.log('\n📋 Looking for cards with number "024" in SoulCalibur sets:');
        db.all(
            'SELECT name, set_name, card_number FROM cards WHERE set_name LIKE "%SoulCalibur%" AND card_number LIKE "%24%" ORDER BY set_name, card_number',
            [],
            (err, rows) => {
                if (err) {
                    console.error('Error querying database:', err.message);
                } else if (rows.length > 0) {
                    console.log('   Found SoulCalibur cards with number containing "24":');
                    rows.forEach(row => {
                        console.log(`   - "${row.name}" (Set: "${row.set_name}", Number: "${row.card_number}")`);
                    });
                } else {
                    console.log('   No SoulCalibur cards found with number containing "24".');
                }
                
                // Check card numbers format - are they padded with zeros?
                console.log('\n📋 Sample card numbers in SoulCalibur sets:');
                db.all(
                    'SELECT DISTINCT card_number FROM cards WHERE set_name LIKE "%SoulCalibur%" AND card_number IS NOT NULL ORDER BY CAST(card_number AS INTEGER) LIMIT 20',
                    [],
                    (err, rows) => {
                        if (err) {
                            console.error('Error querying database:', err.message);
                        } else {
                            console.log('   Sample card numbers:');
                            rows.forEach(row => {
                                console.log(`   - "${row.card_number}"`);
                            });
                        }
                        
                        // Close database
                        db.close((err) => {
                            if (err) {
                                console.error('Error closing database:', err.message);
                            } else {
                                console.log('\n🔒 Database connection closed');
                            }
                        });
                    }
                );
            }
        );
        
    } catch (error) {
        console.error('Error checking specific card:', error.message);
    }
}

// Run the check
checkSpecificCard();
