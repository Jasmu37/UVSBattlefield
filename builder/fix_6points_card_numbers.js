const fs = require('fs');
const path = require('path');

// File paths
const COMPLETE_CARD_DATABASE = path.join(__dirname, '..', 'src', 'complete_card_database.json');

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

async function fix6PointsCardNumbers() {
    console.log('🔧 Starting fix for 6 Points Promos card numbers...');
    console.log(`📋 Official order contains ${OFFICIAL_ORDER.length} cards`);
    
    // Read the complete card database
    console.log('📖 Loading complete card database...');
    let cardDatabase;
    try {
        const data = fs.readFileSync(COMPLETE_CARD_DATABASE, 'utf8');
        cardDatabase = JSON.parse(data);
        console.log(`✅ Loaded ${cardDatabase.length} total cards from database`);
    } catch (error) {
        console.error('❌ Error loading complete card database:', error);
        return;
    }
    
    // Find all cards from "6 Points Promos" set
    const sixPointsCards = cardDatabase.filter(card => card.set === "6 Points Promos");
    console.log(`🎯 Found ${sixPointsCards.length} cards in "6 Points Promos" set`);
    
    // Create a map of card names to their database entries for quick lookup
    const cardMap = new Map();
    sixPointsCards.forEach(card => {
        cardMap.set(card.name, card);
    });
    
    // Track changes
    let updatedCount = 0;
    let notFoundCards = [];
    let duplicateNumbers = new Set();
    
    // Assign correct card numbers based on official order
    console.log('\n🔄 Updating card numbers...');
    
    for (let i = 0; i < OFFICIAL_ORDER.length; i++) {
        const cardName = OFFICIAL_ORDER[i];
        const correctNumber = (i + 1).toString(); // 1-based numbering
        
        if (cardMap.has(cardName)) {
            const card = cardMap.get(cardName);
            const oldNumber = card.card_number;
            
            // Check if this number was already assigned (duplicate detection)
            if (duplicateNumbers.has(correctNumber)) {
                console.log(`⚠️  Warning: Number ${correctNumber} already assigned!`);
            }
            duplicateNumbers.add(correctNumber);
            
            // Update the card number
            card.card_number = correctNumber;
            updatedCount++;
            
            if (oldNumber !== correctNumber) {
                console.log(`  ✅ "${cardName}": ${oldNumber} → ${correctNumber}`);
            } else {
                console.log(`  ✓ "${cardName}": ${correctNumber} (already correct)`);
            }
        } else {
            notFoundCards.push(cardName);
            console.log(`  ❌ Card not found: "${cardName}"`);
        }
    }
    
    // Report results
    console.log('\n📊 Summary:');
    console.log(`  Updated: ${updatedCount}/${OFFICIAL_ORDER.length} cards`);
    console.log(`  Not found: ${notFoundCards.length} cards`);
    
    if (notFoundCards.length > 0) {
        console.log('\n❌ Cards not found in database:');
        notFoundCards.forEach(name => console.log(`    - "${name}"`));
    }
    
    // Check for any cards in the set that weren't in our official list
    const unmatchedCards = sixPointsCards.filter(card => 
        !OFFICIAL_ORDER.includes(card.name)
    );
    
    if (unmatchedCards.length > 0) {
        console.log(`\n⚠️  Found ${unmatchedCards.length} cards in database not in official list:`);
        unmatchedCards.forEach(card => 
            console.log(`    - "${card.name}" (current #${card.card_number})`)
        );
    }
    
    // Save the updated database
    console.log('\n💾 Saving updated database...');
    try {
        const updatedData = JSON.stringify(cardDatabase, null, 2);
        fs.writeFileSync(COMPLETE_CARD_DATABASE, updatedData, 'utf8');
        console.log('✅ Database saved successfully!');
    } catch (error) {
        console.error('❌ Error saving database:', error);
        return;
    }
    
    console.log('\n🎉 6 Points Promos card number fix completed!');
}

// Run the fix
fix6PointsCardNumbers().catch(console.error);

