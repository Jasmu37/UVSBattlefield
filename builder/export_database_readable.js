const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

console.log(' EXPORTING DATABASE TO READABLE JSON');
console.log('=' .repeat(50));

async function exportDatabase() {
    const db = new sqlite3.Database('cards.db');
    
    // Get all cards with their set information
    const allCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            ORDER BY set_name, card_number
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`📋 Found ${allCards.length} cards to export`);
    
    // Group cards by set for easier reading
    const cardsBySet = {};
    
    allCards.forEach(card => {
        const setName = card.set_name || 'Unknown Set';
        
        if (!cardsBySet[setName]) {
            cardsBySet[setName] = {
                set_name: setName,
                total_cards: 0,
                cards: []
            };
        }
        
        cardsBySet[setName].total_cards++;
        cardsBySet[setName].cards.push({
            id: card.id,
            name: card.name,
            card_number: card.card_number,
            type: card.type,
            image_url: card.image_url
        });
    });
    
    // Convert to array and sort by set name
    const organizedData = Object.values(cardsBySet).sort((a, b) => a.set_name.localeCompare(b.set_name));
    
    // Create the export data
    const exportData = {
        export_date: new Date().toISOString(),
        total_cards: allCards.length,
        total_sets: organizedData.length,
        sets: organizedData
    };
    
    // Save to file
    fs.writeFileSync('database_readable_export.json', JSON.stringify(exportData, null, 2));
    
    console.log('\n🎉 EXPORT COMPLETE!');
    console.log(`📊 Total cards exported: ${allCards.length}`);
    console.log(`📁 Total sets exported: ${organizedData.length}`);
    console.log(`💾 File saved: database_readable_export.json`);
    
    // Show summary of sets
    console.log('\n📋 SET SUMMARY:');
    console.log('=' .repeat(40));
    
    organizedData.forEach((set, index) => {
        console.log(`${(index + 1).toString().padStart(3)}. "${set.set_name}" → ${set.total_cards} cards`);
    });
    
    db.close();
}

exportDatabase().catch(error => {
    console.error('❌ Export failed:', error);
    process.exit(1);
});