const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

// Function to debug image URLs
function debugImageUrls() {
    try {
        console.log('🔍 Debugging image URLs...');
        
        // Connect to SQLite database
        const db = new sqlite3.Database('cards.db');
        console.log('✅ Database connection successful.');
        
        // Check if combined_images folder exists
        const imagesPath = path.join(__dirname, 'combined_images');
        console.log(`📁 Images path: ${imagesPath}`);
        console.log(`📁 Path exists: ${fs.existsSync(imagesPath)}`);
        
        // Get a few cards with image_urls to test
        console.log('\n📋 Testing cards with image URLs...\n');
        
        db.all(
            'SELECT id, name, set_name, card_number, image_url FROM cards WHERE image_url IS NOT NULL AND image_url != "" ORDER BY RANDOM() LIMIT 10',
            [],
            (err, rows) => {
                if (err) {
                    console.error('Database error:', err.message);
                } else {
                    rows.forEach((row, index) => {
                        console.log(`📋 Card ${index + 1}: ${row.name}`);
                        console.log(`   Set: ${row.set_name} #${row.card_number}`);
                        console.log(`   Image URL: ${row.image_url}`);
                        
                        // Extract filename from image_url
                        const filename = row.image_url.replace('/combined_images/', '');
                        const filePath = path.join(imagesPath, filename);
                        
                        console.log(`   Filename: ${filename}`);
                        console.log(`   Full path: ${filePath}`);
                        
                        if (fs.existsSync(filePath)) {
                            const stats = fs.statSync(filePath);
                            console.log(`   ✅ File exists (${(stats.size / 1024).toFixed(1)} KB)`);
                            
                            // Test if the URL would work in a browser
                            const testUrl = `http://localhost:3000${row.image_url}`;
                            console.log(`   🌐 Test URL: ${testUrl}`);
                        } else {
                            console.log(`   ❌ File not found`);
                        }
                        console.log('');
                    });
                }
                
                // Test specific SoulCalibur cards we know we updated
                console.log('🎯 Testing SoulCalibur cards we updated...\n');
                
                const testCards = [
                    { name: "Assassin's Secret", set: "SoulCalibur 4: Quest of Souls", number: "24" },
                    { name: "Acrobatic", set: "SoulCalibur 4: Quest of Souls", number: "39" }
                ];
                
                testCards.forEach((testCard, index) => {
                    db.get(
                        'SELECT * FROM cards WHERE name = ? AND set_name = ? AND card_number = ?',
                        [testCard.name, testCard.set, testCard.number],
                        (err, row) => {
                            if (err) {
                                console.log(`   ❌ Database error: ${err.message}`);
                            } else if (row) {
                                console.log(`📋 Updated card ${index + 1}: ${row.name}`);
                                console.log(`   Image URL: ${row.image_url}`);
                                
                                const filename = row.image_url.replace('/combined_images/', '');
                                const filePath = path.join(imagesPath, filename);
                                const testUrl = `http://localhost:3000${row.image_url}`;
                                
                                if (fs.existsSync(filePath)) {
                                    const stats = fs.statSync(filePath);
                                    console.log(`   ✅ File exists (${(stats.size / 1024).toFixed(1)} KB)`);
                                    console.log(`   🌐 Test URL: ${testUrl}`);
                                } else {
                                    console.log(`   ❌ File not found`);
                                }
                                console.log('');
                            } else {
                                console.log(`   ❌ Card not found: ${testCard.name}`);
                            }
                        }
                    );
                });
                
                // Close database
                setTimeout(() => {
                    db.close((err) => {
                        if (err) {
                            console.error('Error closing database:', err.message);
                        } else {
                            console.log('🔒 Database connection closed');
                        }
                    });
                }, 1000);
            }
        );
        
    } catch (error) {
        console.error('Error debugging image URLs:', error.message);
    }
}

// Run the debug
debugImageUrls();
