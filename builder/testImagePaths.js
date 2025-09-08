const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Function to test image paths
function testImagePaths() {
    try {
        console.log('🧪 Testing updated image paths...');
        
        // Connect to SQLite database
        const db = new sqlite3.Database('cards.db');
        console.log('✅ Database connection successful.');
        
        // Check if combined_images folder exists
        const imagesPath = path.join(__dirname, 'combined_images');
        if (!fs.existsSync(imagesPath)) {
            console.error('❌ combined_images folder not found!');
            return;
        }
        
        // Test specific cards that we know were updated
        const testCards = [
            { name: "Assassin's Secret", set: "SoulCalibur 4: Quest of Souls", number: "24" },
            { name: "Acrobatic", set: "SoulCalibur 4: Quest of Souls", number: "39" },
            { name: "Amy", set: "SoulCalibur 4: Quest of Souls", number: "55" }
        ];
        
        console.log('\n🔍 Testing specific updated cards...\n');
        
        testCards.forEach((testCard, index) => {
            console.log(`📋 Test ${index + 1}: ${testCard.name}`);
            
            // Query the database for this card
            db.get(
                'SELECT * FROM cards WHERE name = ? AND set_name = ? AND card_number = ?',
                [testCard.name, testCard.set, testCard.number],
                (err, row) => {
                    if (err) {
                        console.log(`   ❌ Database error: ${err.message}`);
                    } else if (row) {
                        console.log(`   ✅ Found card in database (ID: ${row.id})`);
                        console.log(`   📁 Image URL: ${row.image_url}`);
                        
                        // Extract filename from image_url
                        const filename = row.image_url.replace('/combined_images/', '');
                        const filePath = path.join(imagesPath, filename);
                        
                        // Check if the file exists
                        if (fs.existsSync(filePath)) {
                            const stats = fs.statSync(filePath);
                            console.log(`   ✅ Image file exists (${(stats.size / 1024).toFixed(1)} KB)`);
                        } else {
                            console.log(`   ❌ Image file not found: ${filePath}`);
                        }
                    } else {
                        console.log(`   ❌ Card not found in database`);
                    }
                    
                    console.log(''); // Empty line
                }
            );
        });
        
        // Also test a few random cards to see their current image_url status
        console.log('🔍 Testing random cards to see image_url status...\n');
        
        db.all(
            'SELECT name, set_name, card_number, image_url FROM cards WHERE image_url IS NOT NULL AND image_url != "" ORDER BY RANDOM() LIMIT 5',
            [],
            (err, rows) => {
                if (err) {
                    console.error('Database error:', err.message);
                } else {
                    rows.forEach((row, index) => {
                        console.log(`📋 Random card ${index + 1}: ${row.name}`);
                        console.log(`   Set: ${row.set_name} #${row.card_number}`);
                        console.log(`   Image URL: ${row.image_url}`);
                        
                        // Check if the file exists
                        const filename = row.image_url.replace('/combined_images/', '');
                        const filePath = path.join(imagesPath, filename);
                        
                        if (fs.existsSync(filePath)) {
                            const stats = fs.statSync(filePath);
                            console.log(`   ✅ File exists (${(stats.size / 1024).toFixed(1)} KB)`);
                        } else {
                            console.log(`   ❌ File not found`);
                        }
                        console.log('');
                    });
                }
                
                // Close database
                db.close((err) => {
                    if (err) {
                        console.error('Error closing database:', err.message);
                    } else {
                        console.log('🔒 Database connection closed');
                    }
                });
            }
        );
        
    } catch (error) {
        console.error('Error testing image paths:', error.message);
    }
}

// Run the test
testImagePaths();
