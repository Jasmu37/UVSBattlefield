const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

console.log('🔍 Finding Probable Matches');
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
const currentMapping = {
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

// Function to normalize set names for matching
function normalizeSetName(setName) {
    return setName.toLowerCase()
        .replace(/[^a-z0-9]/g, '')
        .replace(/\s+/g, '');
}

// Function to calculate similarity score between two strings
function calculateSimilarity(str1, str2) {
    const normalized1 = normalizeSetName(str1);
    const normalized2 = normalizeSetName(str2);
    
    // Exact match
    if (normalized1 === normalized2) {
        return 100;
    }
    
    // Contains match
    if (normalized1.includes(normalized2) || normalized2.includes(normalized1)) {
        const minLength = Math.min(normalized1.length, normalized2.length);
        const maxLength = Math.max(normalized1.length, normalized2.length);
        return (minLength / maxLength) * 80;
    }
    
    // Partial match (first 3 characters)
    if (normalized1.length >= 3 && normalized2.length >= 3) {
        if (normalized1.substring(0, 3) === normalized2.substring(0, 3)) {
            return 50;
        }
    }
    
    // Word-based matching
    const words1 = str1.toLowerCase().split(/[\s\-_]+/);
    const words2 = str2.toLowerCase().split(/[\s\-_]+/);
    
    let commonWords = 0;
    for (const word1 of words1) {
        for (const word2 of words2) {
            if (word1.length > 2 && word2.length > 2) {
                if (word1.includes(word2) || word2.includes(word1)) {
                    commonWords++;
                }
            }
        }
    }
    
    if (commonWords > 0) {
        const maxWords = Math.max(words1.length, words2.length);
        return (commonWords / maxWords) * 60;
    }
    
    return 0;
}

// Function to find probable matches for a set code
function findProbableMatches(setCode, unmappedDbSets) {
    const matches = [];
    
    unmappedDbSets.forEach(dbSet => {
        const score = calculateSimilarity(setCode, dbSet.set_name);
        if (score > 0) {
            matches.push({
                setCode: setCode,
                dbSetName: dbSet.set_name,
                cardCount: dbSet.card_count,
                score: score
            });
        }
    });
    
    return matches.sort((a, b) => b.score - a.score);
}

// Function to get all unmapped database set names
function getUnmappedDatabaseSets() {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT DISTINCT set_name, COUNT(*) as card_count
            FROM cards 
            WHERE set_name IS NOT NULL AND set_name != ''
            GROUP BY set_name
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
            
            resolve(unmappedDbSets);
        });
    });
}

// Function to save confirmed mappings
function saveConfirmedMappings(confirmedMappings) {
    const updatedMapping = { ...currentMapping, ...confirmedMappings };
    
    const mappingData = {
        timestamp: new Date().toISOString(),
        totalMappings: Object.keys(updatedMapping).length,
        mapping: updatedMapping
    };
    
    fs.writeFileSync('confirmed_mapping.json', JSON.stringify(mappingData, null, 2));
    console.log('💾 Confirmed mapping saved to confirmed_mapping.json');
    
    // Also save as JavaScript object for easy copying
    let jsOutput = 'const SET_CODE_MAPPING = {\n';
    Object.keys(updatedMapping).sort().forEach(setCode => {
        jsOutput += `    '${setCode}': '${updatedMapping[setCode]}',\n`;
    });
    jsOutput += '};';
    
    fs.writeFileSync('confirmed_mapping.js', jsOutput);
    console.log('💾 JavaScript mapping saved to confirmed_mapping.js');
}

// Main function to find probable matches
async function findProbableMatches() {
    try {
        console.log('📋 Getting unmapped database set names...');
        const unmappedDbSets = await getUnmappedDatabaseSets();
        console.log(`📊 Found ${unmappedDbSets.length} unmapped database sets`);
        
        console.log('\n🔍 Analyzing probable matches...');
        console.log('=' .repeat(80));
        
        const allProbableMatches = [];
        
        for (const setCode of unmappedSetCodes) {
            console.log(`\n📂 Analyzing set code: "${setCode}"`);
            const matches = findProbableMatches(setCode, unmappedDbSets);
            
            if (matches.length > 0) {
                console.log(`   Top 3 probable matches:`);
                matches.slice(0, 3).forEach((match, index) => {
                    console.log(`   ${index + 1}. "${match.dbSetName}" (${match.cardCount} cards) - Score: ${match.score}`);
                });
                
                allProbableMatches.push({
                    setCode: setCode,
                    matches: matches.slice(0, 3)
                });
            } else {
                console.log(`   ❌ No probable matches found`);
                allProbableMatches.push({
                    setCode: setCode,
                    matches: []
                });
            }
        }
        
        console.log('\n' + '=' .repeat(80));
        console.log('🎯 PROBABLE MATCHES FOR CONFIRMATION');
        console.log('=' .repeat(80));
        
        const confirmedMappings = {};
        
        for (const item of allProbableMatches) {
            if (item.matches.length > 0) {
                const bestMatch = item.matches[0];
                console.log(`\n❓ I believe "${item.setCode}" corresponds to "${bestMatch.dbSetName}" (Score: ${bestMatch.score})`);
                console.log(`   Alternative options:`);
                item.matches.slice(1).forEach((match, index) => {
                    console.log(`   - "${match.dbSetName}" (Score: ${match.score})`);
                });
                
                // For now, we'll just show the matches
                // In a real scenario, you would ask for user confirmation here
                console.log(`   💡 Suggestion: "${item.setCode}" -> "${bestMatch.dbSetName}"`);
            } else {
                console.log(`\n❓ No probable match found for "${item.setCode}"`);
                console.log(`   💡 This set code may need manual investigation`);
            }
        }
        
        console.log('\n' + '=' .repeat(80));
        console.log('📊 SUMMARY');
        console.log('=' .repeat(80));
        console.log(`   Total unmapped set codes: ${unmappedSetCodes.length}`);
        console.log(`   Set codes with probable matches: ${allProbableMatches.filter(item => item.matches.length > 0).length}`);
        console.log(`   Set codes needing manual investigation: ${allProbableMatches.filter(item => item.matches.length === 0).length}`);
        
        // Save the analysis results
        const analysisData = {
            timestamp: new Date().toISOString(),
            unmappedSetCodes: unmappedSetCodes,
            probableMatches: allProbableMatches,
            currentMapping: currentMapping
        };
        
        fs.writeFileSync('probable_matches_analysis.json', JSON.stringify(analysisData, null, 2));
        console.log('\n💾 Analysis saved to probable_matches_analysis.json');
        
        return allProbableMatches;
        
    } catch (error) {
        console.error('❌ Error in findProbableMatches:', error);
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
findProbableMatches().catch(console.error);
