const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🔍 Creating comprehensive set mapping...');

// Connect to database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        return;
    }
    console.log('✅ Connected to cards database');
});

// Function to get all unique set names from database
function getDatabaseSetNames() {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT DISTINCT set_name, COUNT(*) as card_count
            FROM cards 
            WHERE set_name IS NOT NULL AND set_name != ''
            GROUP BY set_name
            ORDER BY set_name
        `;
        
        db.all(query, [], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

// Function to get sample cards for a set
function getSampleCardsForSet(setName) {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, set_name, card_number
            FROM cards 
            WHERE set_name = ?
            ORDER BY CAST(card_number AS INTEGER)
            LIMIT 5
        `;
        
        db.all(query, [setName], (err, rows) => {
            if (err) {
                reject(err);
            } else {
                resolve(rows);
            }
        });
    });
}

// Function to normalize set names for matching
function normalizeSetName(setName) {
    return setName.toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .replace(/\s+/g, '');
}

// Function to find potential matches between set codes and database set names
function findPotentialMatches(setCode, dbSetNames) {
    const normalizedSetCode = setCode.toLowerCase();
    const matches = [];
    
    dbSetNames.forEach(dbSet => {
        const normalizedDbName = normalizeSetName(dbSet.set_name);
        
        // Exact match
        if (normalizedDbName === normalizedSetCode) {
            matches.push({ ...dbSet, score: 100, matchType: 'exact' });
        }
        // Contains match
        else if (normalizedDbName.includes(normalizedSetCode) || normalizedSetCode.includes(normalizedDbName)) {
            const score = Math.min(normalizedDbName.length, normalizedSetCode.length) / 
                         Math.max(normalizedDbName.length, normalizedSetCode.length) * 80;
            matches.push({ ...dbSet, score: Math.round(score), matchType: 'contains' });
        }
        // Partial match
        else if (normalizedDbName.includes(normalizedSetCode.substring(0, 3)) || 
                 normalizedSetCode.includes(normalizedDbName.substring(0, 3))) {
            matches.push({ ...dbSet, score: 50, matchType: 'partial' });
        }
    });
    
    return matches.sort((a, b) => b.score - a.score);
}

// Main mapping function
async function createSetMapping() {
    try {
        console.log('📋 Getting database set names...');
        const dbSetNames = await getDatabaseSetNames();
        console.log(`📊 Found ${dbSetNames.length} unique set names in database`);
        
        // Set codes from scraped images (from previous analysis)
        const scrapedSetCodes = [
            '4pointpromo', 'aot02', 'battleforpower', 'capcomleaguekit', 'cr02', 'cuttingedge',
            'darkpath', 'darkstalkers', 'darkstalkerstin', 'deadlyground', 'domination', 'fightfor',
            'flamesoffame', 'flashofblades', 'fng', 'highercalibur', 'indines', 'kingoffighters',
            'kofxiii', 'legacypromo', 'megaman', 'mha01', 'mha02', 'mha03', 'mha04', 'mha05',
            'mha06', 'mhademo', 'mortalkombat', 'neomax', 'penny', 'platinum', 'realmofmidnight',
            'redhorizon', 'riseofmasters', 'rot', 'ryuvsakuma', 'snk', 'soularena', 'soulcalibur3',
            'streetfighter', 'tmnt01', 'tov', 'warhammer', 'warriorsdream', 'warriorsofthenight',
            'yyh', 'yyhdt'
        ];
        
        console.log('\n🔍 Analyzing potential matches...');
        const mapping = {};
        
        for (const setCode of scrapedSetCodes) {
            console.log(`\n📂 Analyzing set code: ${setCode}`);
            const matches = findPotentialMatches(setCode, dbSetNames);
            
            if (matches.length > 0) {
                const bestMatch = matches[0];
                console.log(`   Best match: "${bestMatch.set_name}" (score: ${bestMatch.score}, type: ${bestMatch.matchType})`);
                
                if (bestMatch.score >= 50) {
                    mapping[setCode] = bestMatch.set_name;
                    console.log(`   ✅ Mapped: ${setCode} -> "${bestMatch.set_name}"`);
                } else {
                    console.log(`   ⚠️ No good match found for ${setCode}`);
                }
                
                // Show sample cards for the best match
                if (bestMatch.score >= 50) {
                    const sampleCards = await getSampleCardsForSet(bestMatch.set_name);
                    console.log(`   📋 Sample cards: ${sampleCards.map(c => c.name).join(', ')}`);
                }
            } else {
                console.log(`   ❌ No matches found for ${setCode}`);
            }
        }
        
        console.log('\n🎯 Final Mapping Results:');
        console.log('const SET_CODE_MAPPING = {');
        Object.keys(mapping).sort().forEach(setCode => {
            console.log(`    '${setCode}': '${mapping[setCode]}',`);
        });
        console.log('};');
        
        console.log(`\n📊 Summary:`);
        console.log(`   Total scraped set codes: ${scrapedSetCodes.length}`);
        console.log(`   Successfully mapped: ${Object.keys(mapping).length}`);
        console.log(`   Mapping success rate: ${((Object.keys(mapping).length / scrapedSetCodes.length) * 100).toFixed(1)}%`);
        
        // Save mapping to file
        const mappingData = {
            timestamp: new Date().toISOString(),
            totalScrapedSets: scrapedSetCodes.length,
            mappedSets: Object.keys(mapping).length,
            successRate: (Object.keys(mapping).length / scrapedSetCodes.length) * 100,
            mapping: mapping
        };
        
        fs.writeFileSync('set_mapping.json', JSON.stringify(mappingData, null, 2));
        console.log('\n💾 Mapping saved to set_mapping.json');
        
    } catch (error) {
        console.error('❌ Error in createSetMapping:', error);
    } finally {
        db.close((err) => {
            if (err) {
                console.error('❌ Error closing database:', err);
            } else {
                console.log('🔒 Database connection closed');
            }
        });
    }
}

// Run the mapping
createSetMapping();
