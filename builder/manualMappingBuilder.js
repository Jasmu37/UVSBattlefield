const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

console.log('🔍 Manual Mapping Builder');
console.log('=' .repeat(50));

// Connect to database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        return;
    }
    console.log('✅ Connected to cards database');
});

// Current mapping (from previous analysis)
let currentMapping = {
    '4pointpromo': '4 Points Promos',
    'battleforpower': 'Mega Man: Battle for Power',
    'capcomleaguekit': 'Capcom League Kit',
    'cuttingedge': 'SNK: The Cutting Edge',
    'darkpath': 'Challenger: My Hero Academia Dark Hero Arc',
    'darkstalkers': 'Darkstalkers',
    'darkstalkerstin': 'Darkstalkers',
    'deadlyground': 'Challenger: Trigun Stampede Alts',
    'domination': 'Red Horizon: Blood Omen',
    'fightfor': 'Challenger: Street Fighter 6',
    'flamesoffame': 'SNK: Flames of Fame',
    'flashofblades': 'SNK: Flames of Fame',
    'highercalibur': 'Heroes Clash',
    'kingoffighters': 'The King of Fighters 13',
    'legacypromo': 'Legacy promos',
    'megaman': 'Mega Man',
    'mortalkombat': 'Mortal Kombat',
    'platinum': 'Platinum',
    'realmofmidnight': 'Street Fighter: Warrior\'s Dream',
    'redhorizon': 'Red Horizon',
    'riseofmasters': 'Mega Man: Rise of the Masters',
    'snk': 'SNK',
    'soularena': 'SoulCalibur 3',
    'soulcalibur3': 'SoulCalibur 3',
    'streetfighter': 'Street Fighter',
    'warhammer': 'Darkstalkers: Warriors of the night',
    'warriorsdream': 'Darkstalkers: Warriors of the night',
    'warriorsofthenight': 'ShadoWar',
};

// Unmapped set codes (from previous analysis)
const unmappedSetCodes = [
    'aot02', 'cr02', 'fng', 'indines', 'kofxiii', 'mha01', 'mha02', 'mha03', 
    'mha04', 'mha05', 'mha06', 'mhademo', 'neomax', 'penny', 'rot', 'ryuvsakuma', 
    'tmnt01', 'tov', 'yyh', 'yyhdt'
];

// Function to parse filename
function parseFilename(filename) {
    // Expected format: {set}_{number}.jpg (e.g., "tmnt01_001.jpg")
    const match = filename.match(/^([a-zA-Z0-9]+)_(\d+)\.jpg$/);
    if (match) {
        return {
            setCode: match[1],
            cardNumber: match[2]
        };
    }
    return null;
}

// Function to search database for matching card
function findMatchingCard(setCode, cardNumber) {
    return new Promise((resolve, reject) => {
        // First, get all unmapped database set names
        const query = `
            SELECT DISTINCT set_name
            FROM cards 
            WHERE set_name IS NOT NULL AND set_name != ''
            ORDER BY set_name
        `;
        
        db.all(query, [], (err, allSets) => {
            if (err) {
                reject(err);
                return;
            }
            
            // Filter out already mapped sets
            const mappedSetNames = Object.values(currentMapping);
            const unmappedDbSets = allSets.filter(set => !mappedSetNames.includes(set.set_name));
            
            console.log(`\n🔍 Searching for card #${cardNumber} from set code "${setCode}"`);
            console.log(`📊 Checking ${unmappedDbSets.length} unmapped database sets...`);
            
            // Search for the card number in unmapped sets
            const cardQuery = `
                SELECT id, name, set_name, card_number
                FROM cards 
                WHERE set_name = ? AND card_number = ?
                LIMIT 1
            `;
            
            let found = false;
            let checkedCount = 0;
            
            // Check each unmapped set
            for (const dbSet of unmappedDbSets) {
                db.get(cardQuery, [dbSet.set_name, cardNumber], (err, row) => {
                    checkedCount++;
                    
                    if (err) {
                        console.error(`❌ Error checking "${dbSet.set_name}":`, err);
                    } else if (row) {
                        console.log(`✅ FOUND MATCH!`);
                        console.log(`   Set Code: "${setCode}"`);
                        console.log(`   Database Set: "${dbSet.set_name}"`);
                        console.log(`   Card: "${row.name}" (#${row.card_number})`);
                        
                        // Add to mapping
                        currentMapping[setCode] = dbSet.set_name;
                        found = true;
                        
                        console.log(`\n📝 Updated mapping:`);
                        console.log(`   '${setCode}': '${dbSet.set_name}'`);
                        
                        // Save updated mapping
                        saveMapping();
                    }
                    
                    // If we've checked all sets and found nothing
                    if (checkedCount === unmappedDbSets.length && !found) {
                        console.log(`❌ No match found for card #${cardNumber} from set "${setCode}"`);
                        console.log(`   Checked ${unmappedDbSets.length} unmapped database sets`);
                        resolve(null);
                    }
                });
            }
        });
    });
}

// Function to save current mapping
function saveMapping() {
    const mappingData = {
        timestamp: new Date().toISOString(),
        totalMappings: Object.keys(currentMapping).length,
        mapping: currentMapping
    };
    
    fs.writeFileSync('manual_mapping.json', JSON.stringify(mappingData, null, 2));
    console.log('💾 Mapping saved to manual_mapping.json');
    
    // Also save as JavaScript object for easy copying
    let jsOutput = 'const SET_CODE_MAPPING = {\n';
    Object.keys(currentMapping).sort().forEach(setCode => {
        jsOutput += `    '${setCode}': '${currentMapping[setCode]}',\n`;
    });
    jsOutput += '};';
    
    fs.writeFileSync('manual_mapping.js', jsOutput);
    console.log('💾 JavaScript mapping saved to manual_mapping.js');
}

// Function to process a sample filename
async function processSample(filename) {
    console.log(`\n📁 Processing sample filename: "${filename}"`);
    
    const parsed = parseFilename(filename);
    if (!parsed) {
        console.log('❌ Could not parse filename. Expected format: {set}_{number}.jpg');
        return;
    }
    
    console.log(`   Parsed: set="${parsed.setCode}", number="${parsed.cardNumber}"`);
    
    try {
        await findMatchingCard(parsed.setCode, parsed.cardNumber);
    } catch (error) {
        console.error('❌ Error processing sample:', error);
    }
}

// Function to show current status
function showStatus() {
    console.log('\n📊 CURRENT MAPPING STATUS:');
    console.log(`   Total mappings: ${Object.keys(currentMapping).length}`);
    console.log(`   Unmapped set codes: ${unmappedSetCodes.length}`);
    console.log(`   Success rate: ${((Object.keys(currentMapping).length / (Object.keys(currentMapping).length + unmappedSetCodes.length)) * 100).toFixed(1)}%`);
    
    console.log('\n📋 CURRENT MAPPINGS:');
    Object.keys(currentMapping).sort().forEach(setCode => {
        console.log(`   '${setCode}': '${currentMapping[setCode]}'`);
    });
}

// Main function
async function main() {
    console.log('Ready to process sample filenames!');
    console.log('Provide filenames in the format: {set}_{number}.jpg');
    console.log('Example: tmnt01_001.jpg');
    
    showStatus();
    
    // Example usage (you can call this function with your sample filenames)
    // await processSample('tmnt01_001.jpg');
    // await processSample('mha01_001.jpg');
    // etc.
}

// Export functions for use
module.exports = {
    processSample,
    showStatus,
    currentMapping,
    saveMapping
};

// Run if called directly
if (require.main === module) {
    main().catch(console.error);
}
