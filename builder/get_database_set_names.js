const sqlite3 = require('sqlite3').verbose();

console.log('📋 Extracting Database Set Names');
console.log('=' .repeat(50));

async function getDatabaseSetNames() {
    const db = new sqlite3.Database('cards.db');
    
    // Get all unique set names from the database
    const setNames = await new Promise((resolve, reject) => {
        db.all(`
            SELECT DISTINCT set_name 
            FROM cards 
            WHERE set_name IS NOT NULL 
            ORDER BY set_name
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows.map(row => row.set_name));
        });
    });
    
    console.log(`📊 Found ${setNames.length} unique set names in database`);
    
    // Print all set names
    console.log('\n📝 ALL DATABASE SET NAMES:');
    console.log('=' .repeat(50));
    
    setNames.forEach((setName, index) => {
        console.log(`${(index + 1).toString().padStart(3)}. "${setName}"`);
    });
    
    // Also show a simple list for easy copying
    console.log('\n📋 SIMPLE LIST FOR COPYING:');
    console.log('=' .repeat(50));
    
    setNames.forEach(setName => {
        console.log(setName);
    });
    
    // Show summary
    console.log('\n📊 SUMMARY:');
    console.log(`Total unique set names in database: ${setNames.length}`);
    
    // Get total card count for context
    const totalCards = await new Promise((resolve, reject) => {
        db.get('SELECT COUNT(*) as count FROM cards', (err, row) => {
            if (err) reject(err);
            else resolve(row.count);
        });
    });
    
    console.log(`Total cards in database: ${totalCards}`);
    
    db.close();
}

getDatabaseSetNames().catch(error => {
    console.error('❌ Extraction failed:', error);
    process.exit(1);
});
