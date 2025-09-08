const sqlite3 = require('sqlite3');
const fs = require('fs');
const path = require('path');

console.log('🔍 Debugging image display issues...\n');

// Check database
const db = new sqlite3.Database('cards.db');
db.get('SELECT name, image_url FROM cards WHERE image_url IS NOT NULL LIMIT 1', (err, row) => {
    if (err) {
        console.error('Database error:', err);
        return;
    }
    
    if (!row) {
        console.log('❌ No cards with image_url found in database');
        return;
    }
    
    console.log('✅ Sample card from database:');
    console.log('   Name:', row.name);
    console.log('   Image URL:', row.image_url);
    
    // Check if file exists
    const fullPath = path.join(__dirname, row.image_url);
    const exists = fs.existsSync(fullPath);
    console.log('   File exists locally:', exists ? '✅ YES' : '❌ NO');
    
    if (exists) {
        const stats = fs.statSync(fullPath);
        console.log('   File size:', stats.size, 'bytes');
    }
    
    // Check what the URL should be for the browser
    const browserUrl = `http://localhost:3000/${row.image_url}`;
    console.log('   Browser URL:', browserUrl);
    
    console.log('\n🎯 To test:');
    console.log('1. Open browser to: http://localhost:3000/deckbuilder.html');
    console.log('2. Or test image directly: ' + browserUrl);
    
    db.close();
});

