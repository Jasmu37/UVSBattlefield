const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('📋 Generating unmapped lists...');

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

// Main function to generate unmapped lists
async function generateUnmappedLists() {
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
        
        console.log('\n🔍 Analyzing matches...');
        const mapping = {};
        const mappedDbSets = new Set();
        const mappedScrapedSets = new Set();
        
        for (const setCode of scrapedSetCodes) {
            const matches = findPotentialMatches(setCode, dbSetNames);
            
            if (matches.length > 0) {
                const bestMatch = matches[0];
                
                if (bestMatch.score >= 50) {
                    mapping[setCode] = bestMatch.set_name;
                    mappedDbSets.add(bestMatch.set_name);
                    mappedScrapedSets.add(setCode);
                }
            }
        }
        
        // Find unmapped database set names
        const unmappedDbSets = dbSetNames.filter(dbSet => !mappedDbSets.has(dbSet.set_name));
        
        // Find unmapped scraped set codes
        const unmappedScrapedSets = scrapedSetCodes.filter(setCode => !mappedScrapedSets.has(setCode));
        
        console.log('\n📊 MAPPING SUMMARY:');
        console.log(`   Total database sets: ${dbSetNames.length}`);
        console.log(`   Total scraped set codes: ${scrapedSetCodes.length}`);
        console.log(`   Successfully mapped: ${Object.keys(mapping).length}`);
        console.log(`   Unmapped database sets: ${unmappedDbSets.length}`);
        console.log(`   Unmapped scraped set codes: ${unmappedScrapedSets.length}`);
        console.log(`   Current success rate: ${((Object.keys(mapping).length / scrapedSetCodes.length) * 100).toFixed(1)}%`);
        
        console.log('\n📋 LIST 1: UNMAPPED DATABASE SET NAMES');
        console.log('=' .repeat(50));
        unmappedDbSets.forEach((dbSet, index) => {
            console.log(`${index + 1}. "${dbSet.set_name}" (${dbSet.card_count} cards)`);
        });
        
        console.log('\n📋 LIST 2: UNMAPPED SCRAPED SET CODES');
        console.log('=' .repeat(50));
        unmappedScrapedSets.forEach((setCode, index) => {
            console.log(`${index + 1}. "${setCode}"`);
        });
        
        // Save detailed lists to files
        const unmappedData = {
            timestamp: new Date().toISOString(),
            summary: {
                totalDatabaseSets: dbSetNames.length,
                totalScrapedSetCodes: scrapedSetCodes.length,
                successfullyMapped: Object.keys(mapping).length,
                unmappedDatabaseSets: unmappedDbSets.length,
                unmappedScrapedSetCodes: unmappedScrapedSets.length,
                currentSuccessRate: (Object.keys(mapping).length / scrapedSetCodes.length) * 100
            },
            unmappedDatabaseSets: unmappedDbSets.map(dbSet => ({
                set_name: dbSet.set_name,
                card_count: dbSet.card_count
            })),
            unmappedScrapedSetCodes: unmappedScrapedSets,
            currentMapping: mapping
        };
        
        fs.writeFileSync('unmapped_lists.json', JSON.stringify(unmappedData, null, 2));
        console.log('\n💾 Detailed lists saved to unmapped_lists.json');
        
        // Create a simple text file for easy copying
        let textOutput = 'UNMAPPED DATABASE SET NAMES:\n';
        textOutput += '=' .repeat(30) + '\n';
        unmappedDbSets.forEach((dbSet, index) => {
            textOutput += `${index + 1}. "${dbSet.set_name}" (${dbSet.card_count} cards)\n`;
        });
        
        textOutput += '\nUNMAPPED SCRAPED SET CODES:\n';
        textOutput += '=' .repeat(30) + '\n';
        unmappedScrapedSets.forEach((setCode, index) => {
            textOutput += `${index + 1}. "${setCode}"\n`;
        });
        
        fs.writeFileSync('unmapped_lists.txt', textOutput);
        console.log('💾 Simple text lists saved to unmapped_lists.txt');
        
    } catch (error) {
        console.error('❌ Error in generateUnmappedLists:', error);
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

// Run the analysis
generateUnmappedLists();
