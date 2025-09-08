const sqlite3 = require('sqlite3').verbose();

const SET_NAME_TO_FOLDER_MAP = {
    // Promo sets
    '4 Points Promos': '4pointpromo',
    '5 Points Promos': '5pointpromo', 
    '6 Points Promos': '6pointpromo',
    
    // Attack on Titan sets
    'Attack on Titan: Origins of Power': 'aot01',
    'Attack on Titan: Battle for Humanity': 'aot02',
    'Attack on Titan: Apocalypse': 'aot03',
    
    // Teenage Mutant Ninja Turtles
    'Teenage Mutant Ninja Turtles': 'tmnt01',
    
    // Add more as needed...
};

const db = new sqlite3.Database('cards.db');

// Get one card from each unique set (simplified query)
db.all('SELECT DISTINCT set_name FROM cards WHERE image_url IS NULL ORDER BY set_name', (err, setRows) => {
    if (err) {
        console.error(err);
        return;
    }
    
    console.log(`Found ${setRows.length} unique sets with NULL images. Getting sample card from each...`);
    console.log('');
    
    let processedSets = 0;
    let foundTranslations = 0;
    let missingTranslations = 0;
    
    setRows.forEach((setRow, i) => {
        const setName = setRow.set_name;
        
        // Get one sample card from this set
        db.get('SELECT name, card_number FROM cards WHERE set_name = ? AND image_url IS NULL LIMIT 1', [setName], (err, card) => {
            if (err) {
                console.error(err);
                return;
            }
            
            processedSets++;
            
            console.log(`${i + 1}. Set: "${setName}"`);
            if (card) {
                console.log(`   Card: "${card.name}"`);
                console.log(`   Number: "${card.card_number}"`);
            }
            
            const folderCode = SET_NAME_TO_FOLDER_MAP[setName];
            if (folderCode) {
                console.log(`   ✅ Translation: "${setName}" → "${folderCode}"`);
                if (card) {
                    const normalizedNumber = String(card.card_number || '1').padStart(3, '0');
                    const expectedFile = `${folderCode}_${normalizedNumber}.jpg`;
                    console.log(`   📁 Expected file: ${expectedFile}`);
                }
                foundTranslations++;
            } else {
                console.log(`   ❌ NO TRANSLATION FOUND for: "${setName}"`);
                missingTranslations++;
            }
            console.log('');
            
            // If we've processed all sets, show summary and close
            if (processedSets === setRows.length) {
                console.log(`📊 Summary:`);
                console.log(`   ✅ Sets with translations: ${foundTranslations}`);
                console.log(`   ❌ Sets missing translations: ${missingTranslations}`);
                console.log(`   📁 Total unique sets: ${setRows.length}`);
                db.close();
            }
        });
    });
});
