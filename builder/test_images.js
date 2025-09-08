const sqlite3 = require('sqlite3');
const fs = require('fs');
const path = require('path');

const db = new sqlite3.Database('cards.db');

console.log('Testing image URLs and file existence...\n');

// Get a few sample cards with image URLs
db.all(`SELECT name, set_name, card_number, image_url 
        FROM cards 
        WHERE image_url IS NOT NULL 
        LIMIT 5`, (err, rows) => {
    if (err) {
        console.error('Database error:', err);
        return;
    }
    
    console.log('Sample cards with image URLs:');
    rows.forEach((row, i) => {
        console.log(`${i + 1}. Card: "${row.name}"`);
        console.log(`   Set: "${row.set_name}"`);
        console.log(`   Number: "${row.card_number}"`);
        console.log(`   Image URL: "${row.image_url}"`);
        
        // Check if the file actually exists
        if (row.image_url) {
            const fullPath = path.join(__dirname, row.image_url);
            const exists = fs.existsSync(fullPath);
            console.log(`   File exists: ${exists ? '✅ YES' : '❌ NO'}`);
            if (!exists) {
                console.log(`   Expected path: ${fullPath}`);
            }
        }
        console.log('');
    });
    
    db.close();
});

