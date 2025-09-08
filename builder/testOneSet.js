const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Set code to full name mapping
const SET_CODE_MAPPING = {
    'scqos': 'SoulCalibur 4: Quest of Souls',
    'sctos': 'SoulCalibur 4: Tower of Souls',
    'soulcalibur3': 'SoulCalibur 3',
    'soulcalibur6': 'SoulCalibur 6',
    'soularena': 'SoulCalibur 3: Soul Arena',
    'flashofblades': 'SoulCalibur 3: Flash of the Blades',
    'bladesoffury': 'SoulCalibur 3: Blades of Fury',
    'taleofswords': 'SoulCalibur 3: A Tale of Swords & Souls',
    'highercalibur': 'SoulCalibur 3: Higher Calibur',
    'siegfriedvssophitia': 'SoulCalibur 3: Siegfried vs Sophitia',
    'libra': 'SoulCalibur 6: Libra of Souls',
    'darkpath': 'Dark Path'
};

// Function to normalize set name
function normalizeSetName(setCode) {
    const normalized = setCode.toLowerCase().replace(/[^a-z0-9]/g, '');
    return SET_CODE_MAPPING[normalized] || setCode;
}

// Function to normalize card number (remove leading zeros)
function normalizeCardNumber(cardNumber) {
    return cardNumber.replace(/^0+/, '') || '0';
}

// Function to parse filename and extract card details
function parseFilename(filename) {
    // Remove .jpg extension
    const nameWithoutExt = filename.replace('.jpg', '');
    
    // Pattern 1: {BinaryID}_{Set}_{Number}
    let match = nameWithoutExt.match(/^([01]+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            binaryId: match[1],
            setName: normalizeSetName(match[2]),
            cardNumber: normalizeCardNumber(match[3])
        };
    }
    
    // Pattern 2: {CardName}_{Set}_{Number}
    // This pattern handles card names with underscores, followed by set name and number
    match = nameWithoutExt.match(/^(.+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            cardName: match[1].replace(/_/g, ' '),
            setName: normalizeSetName(match[2]),
            cardNumber: normalizeCardNumber(match[3])
        };
    }
    
    return null;
}

// Function to find card in database by set name and card number, or by card name
function findCardInDatabase(db, setName, cardNumber, cardName = null) {
    return new Promise((resolve, reject) => {
        // Try to find by set name and card number first
        db.get(
            'SELECT * FROM cards WHERE set_name = ? AND card_number = ?',
            [setName, cardNumber],
            (err, row) => {
                if (err) {
                    reject(err);
                } else if (row) {
                    resolve(row);
                } else if (cardName) {
                    // If not found by set/number, try by card name
                    db.get(
                        'SELECT * FROM cards WHERE name = ?',
                        [cardName],
                        (err, row) => {
                            if (err) {
                                reject(err);
                            } else {
                                resolve(row);
                            }
                        }
                    );
                } else {
                    resolve(null);
                }
            }
        );
    });
}

// Test function for one set
async function testOneSet() {
    try {
        console.log('🧪 Testing one set: SoulCalibur 4: Quest of Souls');
        
        // Connect to SQLite database
        const db = new sqlite3.Database('cards.db');
        console.log('✅ Database connection successful.');
        
        // Check if combined_images folder exists
        const imagesPath = path.join(__dirname, 'combined_images');
        if (!fs.existsSync(imagesPath)) {
            console.error('❌ combined_images folder not found!');
            return;
        }
        
        // Read all files from combined_images folder
        const files = fs.readdirSync(imagesPath).filter(file => file.endsWith('.jpg'));
        console.log(`📁 Found ${files.length} image files in combined_images folder`);
        
        // Filter files for SoulCalibur 4: Quest of Souls (scqos)
        const scqosFiles = files.filter(file => file.includes('_scqos_'));
        console.log(`🎯 Found ${scqosFiles.length} files for SoulCalibur 4: Quest of Souls`);
        
        if (scqosFiles.length === 0) {
            console.log('❌ No scqos files found!');
            return;
        }
        
        let processedCount = 0;
        let updatedCount = 0;
        let notFoundCount = 0;
        let errorCount = 0;
        
        console.log('\n🔄 Processing SoulCalibur 4: Quest of Souls files...\n');
        
        // Process each scqos file
        for (const file of scqosFiles.slice(0, 10)) { // Test first 10 files
            try {
                console.log(`📋 Processing: ${file}`);
                
                // Parse filename
                const parsed = parseFilename(file);
                
                if (!parsed) {
                    console.log(`   ❌ Could not parse filename`);
                    errorCount++;
                    continue;
                }
                
                console.log(`   ✅ Parsed: Set="${parsed.setName}", Number="${parsed.cardNumber}"`);
                if (parsed.cardName) console.log(`   📝 Card Name: "${parsed.cardName}"`);
                
                // Find corresponding card in database
                const card = await findCardInDatabase(db, parsed.setName, parsed.cardNumber, parsed.cardName);
                
                if (card) {
                    console.log(`   ✅ Found card: "${card.name}" (ID: ${card.id})`);
                    
                    // Update the card's image_url
                    const newImagePath = `/combined_images/${file}`;
                    
                    db.run(
                        'UPDATE cards SET image_url = ? WHERE id = ?',
                        [newImagePath, card.id],
                        (err) => {
                            if (err) {
                                console.log(`   ❌ Error updating card: ${err.message}`);
                                errorCount++;
                            } else {
                                console.log(`   ✅ Updated image path: ${newImagePath}`);
                                updatedCount++;
                            }
                        }
                    );
                    
                    processedCount++;
                } else {
                    console.log(`   ❌ No card found in database`);
                    notFoundCount++;
                }
                
                console.log(''); // Empty line for readability
                
            } catch (error) {
                console.error(`   ❌ Error processing file ${file}:`, error.message);
                errorCount++;
            }
        }
        
        // Wait a moment for all database operations to complete
        setTimeout(() => {
            console.log(`\n🎉 Test complete!`);
            console.log(`📊 Files processed: ${processedCount}`);
            console.log(`✅ Successfully updated: ${updatedCount}`);
            console.log(`❌ Cards not found: ${notFoundCount}`);
            console.log(`❌ Errors: ${errorCount}`);
            
            // Close database
            db.close((err) => {
                if (err) {
                    console.error('Error closing database:', err.message);
                } else {
                    console.log('\n🔒 Database connection closed');
                }
            });
        }, 2000);
        
    } catch (error) {
        console.error('Error testing one set:', error.message);
    }
}

// Run the test
testOneSet();
