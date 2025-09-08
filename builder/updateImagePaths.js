const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Function to make a string URL-safe for filename
function makeUrlSafe(str) {
    if (!str) return '';
    return str
        .replace(/[^a-zA-Z0-9\s]/g, '') // Remove special characters
        .replace(/\s+/g, '_') // Replace spaces with underscores
        .toLowerCase(); // Convert to lowercase
}

// Function to construct local image path using the correct pattern
function constructLocalImagePath(card) {
    const cardName = makeUrlSafe(card.name || '');
    const setName = makeUrlSafe(card.set_name || '');
    const cardNumber = card.card_number || '';
    
    // Construct filename: _{Card_Name}__{Set_Name}__{Card_Number}.jpg
    const filename = `_${cardName}__${setName}__${cardNumber}.jpg`;
    
    return `/combined_images/${filename}`;
}

// Main function to update image paths
async function updateImagePaths() {
    try {
        console.log('🚀 Script starting...');
        console.log('🔄 Updating image paths in database...');
        
        // Connect to SQLite database
        const db = new sqlite3.Database('cards.db');
        console.log('✅ Database connection successful.');
        
        // Get all cards from database
        db.all('SELECT id, name, set_name, card_number, image_url FROM cards', [], (err, rows) => {
            if (err) {
                console.error('Error fetching cards:', err.message);
                return;
            }
            
            const totalCards = rows.length;
            console.log(`📊 Found ${totalCards.toLocaleString()} cards to update`);
            console.log('✅ Card data loaded into memory.');
            console.log('🚀 Starting update process...\n');
            
            let updatedCount = 0;
            let errorCount = 0;
            
            // Process cards in batches for better progress tracking
            const batchSize = 50;
            
            function processBatch(startIndex) {
                const endIndex = Math.min(startIndex + batchSize, totalCards);
                const batch = rows.slice(startIndex, endIndex);
                
                let batchCompleted = 0;
                
                batch.forEach((card) => {
                    const newImagePath = constructLocalImagePath(card);
                    
                    // Update the database
                    db.run(
                        'UPDATE cards SET image_url = ? WHERE id = ?',
                        [newImagePath, card.id],
                        (err) => {
                            if (err) {
                                console.error(`❌ Error updating card ${card.name}:`, err.message);
                                errorCount++;
                            } else {
                                updatedCount++;
                            }
                            
                            batchCompleted++;
                            
                            // Log progress every 100 cards
                            if (updatedCount % 100 === 0) {
                                const percentage = ((updatedCount / totalCards) * 100).toFixed(1);
                                console.log(`✅ Updated ${updatedCount.toLocaleString()} of ${totalCards.toLocaleString()} cards (${percentage}%)`);
                            }
                            
                            // Check if batch is complete
                            if (batchCompleted === batch.length) {
                                // Check if all cards are processed
                                if (endIndex >= totalCards) {
                                    // All done!
                                    console.log(`\n🎉 Update complete!`);
                                    console.log(`📊 Total cards processed: ${totalCards.toLocaleString()}`);
                                    console.log(`✅ Successfully updated: ${updatedCount.toLocaleString()}`);
                                    console.log(`❌ Errors: ${errorCount.toLocaleString()}`);
                                    
                                    // Show some examples
                                    console.log('\n📋 Example updated paths:');
                                    const examples = rows.slice(0, 5);
                                    examples.forEach(card => {
                                        const newPath = constructLocalImagePath(card);
                                        console.log(`   ${card.name} → ${newPath}`);
                                    });
                                    
                                    // Close database
                                    db.close((err) => {
                                        if (err) {
                                            console.error('Error closing database:', err.message);
                                        } else {
                                            console.log('\n🔒 Database connection closed');
                                        }
                                    });
                                } else {
                                    // Process next batch
                                    processBatch(endIndex);
                                }
                            }
                        }
                    );
                });
            }
            
            // Start processing with first batch
            console.log('🔄 Beginning card update loop...');
            processBatch(0);
        });
        
    } catch (error) {
        console.error('Error updating image paths:', error.message);
    }
}

// Run the update
updateImagePaths();
