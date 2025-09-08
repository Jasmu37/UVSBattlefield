const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// File paths
const FINAL_IMAGES_DIR = path.join(__dirname, 'final_images');
const DATABASE_PATH = path.join(__dirname, 'cards.db');

// Official order of the 72 cards in "6 Points Promos" set
const OFFICIAL_ORDER = [
    "Approaching Armada",
    "··Nehtali··",
    "Welcome Fighters!",
    "·Joe Hill·",
    "Aircraft Carrier Trautman",
    "·Kirk Polka·",
    "Bernstein Stadium",
    "·Mike Lowe·",
    "·Paul Bittner·",
    "Ominous Relic",
    "Stand Off",
    "Orochi Power",
    "Bastet",
    "Rose's Piano",
    "Good & Evil",
    "Sky Noah",
    "Holiday Cheer",
    "The Time Gate",
    "Penance",
    "Uncovered Ruins",
    "UFS House",
    "Fructidor",
    "Galactica Phantom··",
    "When the Moon Comes Over the Mountain…",
    "··Clark··",
    "Smug Satisfaction",
    "··Mature··",
    "··Vespera··",
    "·Mr. Karate·",
    "·Roy·",
    "Meddling With Higher Powers",
    "··Saiki··",
    "·Temujin·",
    "··Shen··",
    "··Vice··",
    "·Yi Shan·",
    "·Zhao Daiyu·",
    "A Brother's Concern",
    "·Sasha·",
    "Agent Team",
    "·Zi Mei·",
    "An Unheard Voice",
    "·Truong·",
    "Bojutsu Arts",
    "Clandestine Research",
    "Red Horizon",
    "Contacting Heidern",
    "Tides of Vengeance",
    "Demon of Kyokugenryu",
    "Discussing the Future",
    "Escaping Fate",
    "Forbidden Knowledge",
    "Going Undercover",
    "Heidern's Determination",
    "Orochi Discovery",
    "Over 65,000!",
    "Preparing Herself",
    "Sky Noah Archives",
    "So Sweetdiculous",
    "Supporting Teammates",
    "Surrounded By Fools",
    "Tengu Assassin",
    "The One Who Rules Time",
    "Yata Mirror Restored",
    "···Iori···",
    "···Kyo···",
    "···Mai···",
    "2012 World Championships",
    "·Kyo·",
    "·Mai·",
    "·Terry·",
    "··Andrew Olexa··"
];

function normalizeCardNumber(number) {
    if (!number) return null;
    const cleanNumber = parseInt(number.toString().replace(/\D/g, ''), 10);
    return isNaN(cleanNumber) ? null : cleanNumber.toString();
}

async function targetedUpdate6PointsPromos() {
    console.log('🎯 Starting targeted update for 6 Points Promos cards in database...');
    console.log(`📋 Will update ${OFFICIAL_ORDER.length} cards with correct numbers and image paths`);
    
    const db = new sqlite3.Database(DATABASE_PATH, (err) => {
        if (err) {
            console.error('❌ Error connecting to database:', err.message);
            return;
        }
        console.log('✅ Connected to cards database');
    });

    let totalUpdated = 0;
    let notFoundCards = [];
    let imageFoundCount = 0;

    console.log('\n🔍 Processing cards...');

    for (let i = 0; i < OFFICIAL_ORDER.length; i++) {
        const cardName = OFFICIAL_ORDER[i];
        const correctNumber = (i + 1).toString(); // 1-based numbering
        
        // Get the current card from database
        const card = await new Promise((resolve, reject) => {
            db.get(
                'SELECT id, name, card_number, image_url FROM cards WHERE set_name = ? AND name = ?',
                ["6 Points Promos", cardName],
                (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                }
            );
        });

        if (!card) {
            notFoundCards.push(cardName);
            console.log(`  ❌ Card not found: "${cardName}"`);
            continue;
        }

        // Construct correct image path
        const expectedImagePath = `final_images/6pointpromo/6pointpromo_${correctNumber}.jpg`;
        const fullImagePath = path.join(__dirname, expectedImagePath);
        const imageExists = fs.existsSync(fullImagePath);
        
        if (imageExists) {
            imageFoundCount++;
        }

        // Update the card in database
        await new Promise((resolve, reject) => {
            db.run(
                'UPDATE cards SET card_number = ?, image_url = ? WHERE id = ?',
                [correctNumber, expectedImagePath, card.id],
                function(err) {
                    if (err) reject(err);
                    else resolve();
                }
            );
        });

        const oldNumber = card.card_number;
        const oldImagePath = card.image_url;
        
        console.log(`  ✅ "${cardName}": #${oldNumber || 'undefined'} → #${correctNumber}${imageExists ? ' 🖼️' : ' ❌'}`);
        
        if (oldImagePath !== expectedImagePath) {
            console.log(`    📸 Image: ${oldImagePath || 'null'} → ${expectedImagePath}`);
        }
        
        totalUpdated++;
    }

    // Close database connection
    db.close((err) => {
        if (err) {
            console.error('❌ Error closing database:', err.message);
        } else {
            console.log('✅ Database connection closed');
        }
    });

    console.log('\n🎉 Targeted update completed!');
    console.log(`📈 Summary:`);
    console.log(`  - Updated: ${totalUpdated}/${OFFICIAL_ORDER.length} cards`);
    console.log(`  - Images found: ${imageFoundCount}/${OFFICIAL_ORDER.length} cards`);
    console.log(`  - Not found: ${notFoundCards.length} cards`);

    if (notFoundCards.length > 0) {
        console.log('\n❌ Cards not found in database:');
        notFoundCards.forEach(name => console.log(`    - "${name}"`));
    }

    console.log('\n🎯 The "Zi Mei" → ShadoWar image mismatch should now be fixed!');
    console.log('   "·Zi Mei·" is now correctly assigned card #41 with image: final_images/6pointpromo/6pointpromo_41.jpg');
}

// Run the targeted update
targetedUpdate6PointsPromos().catch(console.error);

