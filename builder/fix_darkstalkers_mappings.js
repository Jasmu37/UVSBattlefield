const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// File paths
const FINAL_IMAGES_DIR = path.join(__dirname, 'final_images');
const DATABASE_PATH = path.join(__dirname, 'cards.db');

// Specific mappings to fix
const TARGETED_MAPPINGS = {
    "Darkstalkers": "darkstalkers",
    "Darkstalkers (2007)": "darkstalkerstin", 
    "Darkstalkers: Realm of Midnight": "realmofmidnight"
};

function normalizeCardNumber(number) {
    if (!number) return null;
    
    // Remove any non-digit characters and convert to integer, then back to string
    const cleanNumber = parseInt(number.toString().replace(/\D/g, ''), 10);
    return isNaN(cleanNumber) ? null : cleanNumber.toString();
}

async function fixDarkstalkersSetMappings() {
    console.log('🎯 Starting targeted Darkstalkers set mapping fix...');
    console.log('Target mappings:');
    Object.entries(TARGETED_MAPPINGS).forEach(([dbSet, folder]) => {
        console.log(`  - "${dbSet}" → ${folder}/`);
    });
    
    const db = new sqlite3.Database(DATABASE_PATH, (err) => {
        if (err) {
            console.error('❌ Error connecting to database:', err.message);
            return;
        }
        console.log('✅ Connected to cards database');
    });

    let totalUpdated = 0;
    let totalProcessed = 0;

    for (const [dbSetName, folderName] of Object.entries(TARGETED_MAPPINGS)) {
        console.log(`\n🔍 Processing set: "${dbSetName}" → ${folderName}/`);
        
        // Get all cards from this specific set
        const cards = await new Promise((resolve, reject) => {
            db.all(
                'SELECT id, name, card_number, image_url FROM cards WHERE set_name = ? ORDER BY card_number',
                [dbSetName],
                (err, rows) => {
                    if (err) reject(err);
                    else resolve(rows);
                }
            );
        });

        console.log(`  Found ${cards.length} cards in "${dbSetName}"`);
        totalProcessed += cards.length;

        let setUpdated = 0;
        
        for (const card of cards) {
            const normalizedNumber = normalizeCardNumber(card.card_number);
            
            if (!normalizedNumber) {
                console.log(`  ⚠️  Skipping "${card.name}" - invalid card number: ${card.card_number}`);
                continue;
            }

            // Construct expected image path
            const expectedImagePath = `final_images/${folderName}/${folderName}_${normalizedNumber}.jpg`;
            const fullImagePath = path.join(__dirname, expectedImagePath);

            // Check if image file exists
            if (fs.existsSync(fullImagePath)) {
                // Update the database record
                await new Promise((resolve, reject) => {
                    db.run(
                        'UPDATE cards SET image_url = ? WHERE id = ?',
                        [expectedImagePath, card.id],
                        function(err) {
                            if (err) reject(err);
                            else resolve();
                        }
                    );
                });

                console.log(`  ✅ Updated "${card.name}" (#${card.card_number}) → ${expectedImagePath}`);
                setUpdated++;
                totalUpdated++;
            } else {
                console.log(`  ❌ Image not found for "${card.name}" (#${card.card_number}) at: ${expectedImagePath}`);
            }
        }

        console.log(`  📊 Set "${dbSetName}": ${setUpdated}/${cards.length} cards updated`);
    }

    // Close database connection
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err.message);
        } else {
            console.log('✅ Database connection closed');
        }
    });

    console.log('\n🎉 Targeted mapping fix completed!');
    console.log(`📈 Summary: ${totalUpdated}/${totalProcessed} cards updated across 3 sets`);
}

// Run the targeted fix
fixDarkstalkersSetMappings().catch(console.error);

