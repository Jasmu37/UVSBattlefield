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
    'darkpath': 'Dark Path',
    'darkstalkerstin': 'Darkstalkers Tin',
    'darkstalkers': 'Darkstalkers',
    'realmofmidnight': 'Realm of Midnight',
    'warriorsofthenight': 'Warriors of the Night',
    'platinum': 'Platinum',
    'domination': 'Domination',
    'streetfighter': 'Street Fighter',
    'fightfor': 'Fight for the Future',
    'warriorsdream': 'Warrior\'s Dream',
    'deadlyground': 'Deadly Ground',
    'sf5': 'Street Fighter 5',
    'mha01': 'My Hero Academia: Collectible Card Game',
    'mha02': 'My Hero Academia: Plus Ultra!',
    'mha03': 'My Hero Academia: Crimson Rampage',
    'mha04': 'My Hero Academia: League of Villains',
    'mha05': 'My Hero Academia: Heroes Clash',
    'mha06': 'My Hero Academia: Girl Power',
    'mha07': 'My Hero Academia: Deck-Building Game',
    'mha08': 'My Hero Academia: Enter the Hero',
    'aot01': 'Attack on Titan: Battle for Humanity',
    'aot02': 'Attack on Titan: Origins of Power',
    'aot03': 'Attack on Titan: Apocalypse',
    'tmnt01': 'TMNT: Shadows of the Past',
    'tekken6': 'Tekken 6',
    'kingoffighters': 'King of Fighters',
    'kofxiii': 'King of Fighters XIII',
    'snk': 'SNK vs Capcom',
    'mortalkombat': 'Mortal Kombat',
    'cuttingedge': 'Cutting Edge',
    'flamesoffame': 'Flames of Fame',
    'nextlevel': 'Next Level',
    'neomax': 'Neo Max',
    'rot': 'Rise of the Machines',
    'riseofmasters': 'Rise of Masters',
    'battleforpower': 'Battle for Power',
    'megaman': 'Mega Man',
    'capcomleaguekit': 'Capcom League Kit',
    'legacypromo': 'Legacy Promos',
    '4pointpromo': '4 Points Promos',
    '5pointpromo': '5 Points Promos',
    '6pointpromo': '6 Points Promos',
    'promo2020': '2020 Promos',
    'promo2025': '2025 Promos',
    'dlc2020': 'DLC 2020',
    'worldwarriors': 'World Warriors',
    'bloodomen': 'Blood Omen',
    'shadowar': 'Shadow War',
    '7thcross': '7th Cross',
    'tov': 'Tales of Valor',
    'yyhdt': 'Yu Yu Hakusho: Dark Tournament',
    'indines': 'Indines',
    'penny': 'Penny Arcade',
    'bebop': 'Cowboy Bebop',
    'cr02': 'Critical Role: Mighty Nein',
    'crmn': 'Critical Role: Vox Machina',
    'tk801': 'Tekken 8',
    'cb02': 'Cowboy Bebop 2',
    'sf60x': 'Street Fighter 60th',
    'fng': 'Fighting Network',
    'sl01': 'Soul Link',
    'redhorizon': 'Red Horizon'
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

// Main function to fix image paths
async function fixImagePaths() {
    try {
        console.log('🚀 Script starting...');
        console.log('🔄 Fixing image paths from actual files...');
        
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
        
        let processedCount = 0;
        let updatedCount = 0;
        let notFoundCount = 0;
        let errorCount = 0;
        
        console.log('🔄 Beginning file processing...\n');
        
        // Process each file
        for (const file of files) {
            try {
                // Parse filename
                const parsed = parseFilename(file);
                
                if (!parsed) {
                    console.log(`⚠️  Could not parse filename: ${file}`);
                    errorCount++;
                    continue;
                }
                
                // Find corresponding card in database by set name and card number, or by card name
                const card = await findCardInDatabase(db, parsed.setName, parsed.cardNumber, parsed.cardName);
                
                if (card) {
                    // Update the card's image_url
                    const newImagePath = `/combined_images/${file}`;
                    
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
                        }
                    );
                    
                    processedCount++;
                    
                    // Log progress every 100 files
                    if (processedCount % 100 === 0) {
                        const percentage = ((processedCount / files.length) * 100).toFixed(1);
                        console.log(`✅ Processed ${processedCount.toLocaleString()} of ${files.length.toLocaleString()} files (${percentage}%)`);
                    }
                } else {
                    console.log(`❌ No card found for: ${parsed.setName} #${parsed.cardNumber}`);
                    notFoundCount++;
                }
                
            } catch (error) {
                console.error(`❌ Error processing file ${file}:`, error.message);
                errorCount++;
            }
        }
        
        // Wait a moment for all database operations to complete
        setTimeout(() => {
            console.log(`\n🎉 Processing complete!`);
            console.log(`📊 Total files processed: ${processedCount.toLocaleString()}`);
            console.log(`✅ Successfully updated: ${updatedCount.toLocaleString()}`);
            console.log(`❌ Cards not found: ${notFoundCount.toLocaleString()}`);
            console.log(`❌ Errors: ${errorCount.toLocaleString()}`);
            
            // Show some examples
            console.log('\n📋 Example updated paths:');
            const sampleFiles = files.slice(0, 5);
            sampleFiles.forEach(file => {
                const parsed = parseFilename(file);
                if (parsed) {
                    console.log(`   ${parsed.setName} #${parsed.cardNumber} → /combined_images/${file}`);
                }
            });
            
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
        console.error('Error fixing image paths:', error.message);
    }
}

// Run the fix
fixImagePaths();
