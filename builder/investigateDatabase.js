const sqlite3 = require('sqlite3').verbose();

// Function to investigate database format
function investigateDatabase() {
    try {
        console.log('🔍 Investigating database format...');
        
        // Connect to SQLite database
        const db = new sqlite3.Database('cards.db');
        console.log('✅ Database connection successful.');
        
        // Look for cards with set names that might match "scqos"
        console.log('\n📋 Looking for cards with set names containing "scqos" or similar:');
        db.all(
            'SELECT DISTINCT set_name FROM cards WHERE set_name LIKE "%scqos%" OR set_name LIKE "%SC%" OR set_name LIKE "%soul%" ORDER BY set_name',
            [],
            (err, rows) => {
                if (err) {
                    console.error('Error querying database:', err.message);
                } else if (rows.length > 0) {
                    console.log('   Found matching set names:');
                    rows.forEach(row => {
                        console.log(`   - "${row.set_name}"`);
                    });
                } else {
                    console.log('   No matching set names found.');
                }
                
                // Also check for card number "024" in any set
                console.log('\n📋 Looking for cards with card number "024":');
                db.all(
                    'SELECT name, set_name, card_number FROM cards WHERE card_number = "024" LIMIT 10',
                    [],
                    (err, rows) => {
                        if (err) {
                            console.error('Error querying database:', err.message);
                        } else if (rows.length > 0) {
                            console.log('   Found cards with number "024":');
                            rows.forEach(row => {
                                console.log(`   - "${row.name}" (Set: "${row.set_name}", Number: "${row.card_number}")`);
                            });
                        } else {
                            console.log('   No cards found with number "024".');
                        }
                        
                        // Show some sample set names to understand the format
                        console.log('\n📋 Sample set names in database:');
                        db.all(
                            'SELECT DISTINCT set_name FROM cards WHERE set_name IS NOT NULL AND set_name != "" ORDER BY set_name LIMIT 20',
                            [],
                            (err, rows) => {
                                if (err) {
                                    console.error('Error querying database:', err.message);
                                } else {
                                    console.log('   Sample set names:');
                                    rows.forEach(row => {
                                        console.log(`   - "${row.set_name}"`);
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
            }
        );
        
    } catch (error) {
        console.error('Error investigating database:', error.message);
    }
}

// Run the investigation
investigateDatabase();
