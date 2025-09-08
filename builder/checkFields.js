const sqlite3 = require('sqlite3').verbose();

// Connect to the database
const db = new sqlite3.Database('cards.db');

console.log('🔍 Checking database fields...\n');

// Get sample data to see available fields
db.all('SELECT * FROM cards LIMIT 3', [], (err, rows) => {
    if (err) {
        console.error('Error fetching cards:', err.message);
    } else {
        console.log('📋 Available fields:');
        if (rows.length > 0) {
            const fields = Object.keys(rows[0]);
            fields.forEach(field => {
                console.log(`   - ${field}`);
            });
            
            console.log('\n📄 Sample card data:');
            rows.forEach((row, index) => {
                console.log(`\nCard ${index + 1}:`);
                fields.forEach(field => {
                    console.log(`   ${field}: ${row[field]}`);
                });
            });
        }
    }
    
    // Close the database
    db.close((err) => {
        if (err) {
            console.error('Error closing database:', err.message);
        } else {
            console.log('\n🔒 Database connection closed');
        }
    });
});
