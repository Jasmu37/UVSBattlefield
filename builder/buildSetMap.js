const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

console.log('🔍 Building Set Map with Fuzzy Search');
console.log('=' .repeat(50));

// Unmapped set codes
const unmappedSetCodes = [
    'aot02', 'cr02', 'fng', 'indines', 'kofxiii', 'mha01', 'mha02', 'mha03', 
    'mha04', 'mha05', 'mha06', 'mhademo', 'neomax', 'penny', 'rot', 'ryuvsakuma', 
    'tmnt01', 'tov', 'yyh', 'yyhdt'
];

// Connect to database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        return;
    }
    console.log('✅ Connected to cards database');
});

// Function to get all database set names
function getDatabaseSets() {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT DISTINCT set_name, COUNT(*) as card_count
            FROM cards 
            WHERE set_name IS NOT NULL AND set_name != ''
            GROUP BY set_name
            ORDER BY set_name
        `;
        
        db.all(query, [], (err, sets) => {
            if (err) {
                reject(err);
            } else {
                resolve(sets);
            }
        });
    });
}

// Function to calculate similarity
function calculateSimilarity(str1, str2) {
    const normalized1 = str1.toLowerCase().replace(/[^a-z0-9]/g, '');
    const normalized2 = str2.toLowerCase().replace(/[^a-z0-9]/g, '');
    
    if (normalized1 === normalized2) return 100;
    if (normalized1.includes(normalized2) || normalized2.includes(normalized1)) return 80;
    if (normalized1.substring(0, 3) === normalized2.substring(0, 3)) return 50;
    
    return 0;
}

// Main function
async function buildSetMap() {
    try {
        console.log('📋 Getting database set names...');
        const dbSets = await getDatabaseSets();
        console.log(`📊 Found ${dbSets.length} database sets`);
        
        const setMap = {};
        
        for (const setCode of unmappedSetCodes) {
            console.log(`\n📂 Analyzing: ${setCode}`);
            
            let bestMatch = null;
            let bestScore = 0;
            
            for (const dbSet of dbSets) {
                const score = calculateSimilarity(setCode, dbSet.set_name);
                if (score > bestScore) {
                    bestScore = score;
                    bestMatch = dbSet;
                }
            }
            
            if (bestMatch && bestScore >= 50) {
                setMap[setCode] = bestMatch.set_name;
                console.log(`   ✅ "${setCode}" → "${bestMatch.set_name}" (score: ${bestScore})`);
            } else {
                console.log(`   ❌ No good match for "${setCode}" (best score: ${bestScore})`);
            }
        }
        
        // Save results
        const result = {
            timestamp: new Date().toISOString(),
            setMap: setMap
        };
        
        fs.writeFileSync('set_map.json', JSON.stringify(result, null, 2));
        console.log('\n💾 Set map saved to set_map.json');
        
        console.log('\n📊 Final mapping:');
        Object.keys(setMap).forEach(code => {
            console.log(`   "${code}": "${setMap[code]}"`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        db.close();
    }
}

buildSetMap();
