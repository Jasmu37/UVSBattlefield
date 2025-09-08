const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🎯 FINAL COMPREHENSIVE IMAGE UPDATE');
console.log('=' .repeat(50));

// FINAL COMPREHENSIVE MAPPING (confirmed by user)
const SET_CODE_MAPPING = {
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
    'aot02': 'Attack on Titan: Battle for Humanity',
    'cr02': 'Critical Role: Heroes of Exandria',
    'fng': 'SNK: Fortune and Glory',
    'indines': 'World of Indines',
    'kofxiii': 'The King of Fighters 13: NeoMax',
    'mha01': 'My Hero Academia',
    'mha02': 'Crimson Rampage',
    'mha03': 'Heroes Clash',
    'mha04': 'League of Villains',
    'mha05': 'Undaunted Raid',
    'mha06': 'Jet Burn',
    'mhademo': 'My Hero Academia Demo',
    'neomax': 'The King of Fighters 13: NeoMax',
    'penny': 'Penny Arcade',
    'rot': 'The King of Fighters 13: Ruler of Time',
    'ryuvsakuma': 'Street Fighter: Ryu vs Akuma',
    'tmnt01': 'Teenage Mutant Ninja Turtles',
    'tov': 'Red Horizon: Tides of Vengeance',
    'yyh': 'Yu Yu Hakusho',
    'yyhdt': 'Yu Yu Hakusho: Dark Tournament'
};

// Connect to database
const db = new sqlite3.Database('cards.db', (err) => {
    if (err) {
        console.error('❌ Error opening database:', err.message);
        return;
    }
    console.log('✅ Connected to cards database');
});

// Function to parse scraped image filename
function parseScrapedFilename(filename) {
    const match = filename.match(/^([a-zA-Z0-9]+)_(\d+)\.jpg$/);
    if (match) {
        return {
            setCode: match[1],
            cardNumber: parseInt(match[2])
        };
    }
    return null;
}

// Function to get all scraped images for a set
function getScrapedImagesForSet(setCode) {
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    if (!fs.existsSync(scrapedImagesPath)) {
        return [];
    }
    
    const allFiles = fs.readdirSync(scrapedImagesPath);
    return allFiles
        .filter(file => file.startsWith(setCode + '_') && file.endsWith('.jpg'))
        .map(file => parseScrapedFilename(file))
        .filter(parsed => parsed !== null)
        .sort((a, b) => a.cardNumber - b.cardNumber);
}

// Function to get all cards for a set from database
function getCardsForSet(setName) {
    return new Promise((resolve, reject) => {
        const query = `
            SELECT id, name, set_name, card_number
            FROM cards 
            WHERE set_name = ?
            ORDER BY CAST(card_number AS INTEGER)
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

// Function to update card's image URL
function updateCardImageUrl(cardId, imageUrl) {
    return new Promise((resolve, reject) => {
        db.run(
            'UPDATE cards SET image_url = ? WHERE id = ?',
            [imageUrl, cardId],
            function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve(this.changes);
                }
            }
        );
    });
}

// Main function to update images using order-based linking
async function updateImagesWithOrderBasedLinking() {
    console.log('📊 MAPPING STATISTICS:');
    console.log(`   Total mappings: ${Object.keys(SET_CODE_MAPPING).length}`);
    console.log(`   Expected success rate: ~90%+`);
    
    let totalUpdated = 0;
    let totalProcessed = 0;
    const results = [];
    
    console.log('\n🔄 Processing sets...');
    
    for (const [setCode, dbSetName] of Object.entries(SET_CODE_MAPPING)) {
        console.log(`\n📂 Processing set: ${setCode} → ${dbSetName}`);
        
        try {
            // Get scraped images for this set
            const scrapedImages = getScrapedImagesForSet(setCode);
            console.log(`   📁 Found ${scrapedImages.length} scraped images`);
            
            if (scrapedImages.length === 0) {
                console.log(`   ⚠️  No scraped images found for ${setCode}`);
                continue;
            }
            
            // Get database cards for this set
            const dbCards = await getCardsForSet(dbSetName);
            console.log(`   🗄️  Found ${dbCards.length} database cards`);
            
            if (dbCards.length === 0) {
                console.log(`   ⚠️  No database cards found for ${dbSetName}`);
                continue;
            }
            
            // Link images to cards by order
            const minLength = Math.min(scrapedImages.length, dbCards.length);
            let setUpdated = 0;
            
            for (let i = 0; i < minLength; i++) {
                const scrapedImage = scrapedImages[i];
                const dbCard = dbCards[i];
                
                const imageUrl = `/scraped_images/${setCode}_${scrapedImage.cardNumber.toString().padStart(3, '0')}.jpg`;
                
                try {
                    await updateCardImageUrl(dbCard.id, imageUrl);
                    setUpdated++;
                    totalUpdated++;
                    
                    results.push({
                        setCode,
                        dbSetName,
                        cardName: dbCard.name,
                        cardId: dbCard.id,
                        imageUrl,
                        success: true
                    });
                } catch (error) {
                    console.error(`   ❌ Error updating card ${dbCard.name}:`, error.message);
                    results.push({
                        setCode,
                        dbSetName,
                        cardName: dbCard.name,
                        cardId: dbCard.id,
                        imageUrl,
                        success: false,
                        error: error.message
                    });
                }
            }
            
            totalProcessed += minLength;
            console.log(`   ✅ Updated ${setUpdated} of ${minLength} cards (${((setUpdated / minLength) * 100).toFixed(1)}%)`);
            
        } catch (error) {
            console.error(`   ❌ Error processing set ${setCode}:`, error.message);
        }
    }
    
    // Final report
    console.log('\n' + '=' .repeat(50));
    console.log('📊 FINAL RESULTS');
    console.log('=' .repeat(50));
    console.log(`✅ Total cards updated: ${totalUpdated}`);
    console.log(`📋 Total cards processed: ${totalProcessed}`);
    console.log(`📈 Success rate: ${((totalUpdated / totalProcessed) * 100).toFixed(1)}%`);
    
    // Save detailed results
    const resultsData = {
        timestamp: new Date().toISOString(),
        totalUpdated,
        totalProcessed,
        successRate: (totalUpdated / totalProcessed) * 100,
        mapping: SET_CODE_MAPPING,
        results
    };
    
    fs.writeFileSync('final_image_update_results.json', JSON.stringify(resultsData, null, 2));
    console.log('\n💾 Detailed results saved to final_image_update_results.json');
    
    // Close database
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err);
        } else {
            console.log('🔒 Database connection closed');
        }
    });
}

// Run the script
updateImagesWithOrderBasedLinking().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
