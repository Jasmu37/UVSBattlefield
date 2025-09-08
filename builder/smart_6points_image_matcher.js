const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// File paths
const DATABASE_PATH = path.join(__dirname, 'cards.db');
const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');

async function smart6PointsImageMatcher() {
    console.log('🧠 Smart 6 Points Promos Image Matcher');
    console.log('=====================================');
    
    // Step 1: Get the official card order from database
    console.log('\n📋 Step 1: Reading official card order from database...');
    
    const db = new sqlite3.Database(DATABASE_PATH);
    
    const officialCards = await new Promise((resolve, reject) => {
        db.all(
            'SELECT name, card_number FROM cards WHERE set_name = ? ORDER BY CAST(card_number AS INTEGER)',
            ["6 Points Promos"],
            (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            }
        );
    });
    
    console.log(`✅ Found ${officialCards.length} cards in official order`);
    
    // Step 2: Get current image filenames
    console.log('\n📁 Step 2: Reading current image filenames...');
    
    const imageFiles = fs.readdirSync(IMAGES_DIR)
        .filter(file => file.endsWith('.jpg'))
        .sort();
    
    console.log(`✅ Found ${imageFiles.length} image files`);
    
    // Step 3: Display the data for AI matching
    console.log('\n🤖 Step 3: Data for AI Cross-Reference');
    console.log('=====================================');
    
    console.log('\n📊 OFFICIAL DATABASE ORDER (1-72):');
    console.log('==================================');
    officialCards.forEach((card, index) => {
        console.log(`${(index + 1).toString().padStart(2, '0')}. "${card.name}" (DB#${card.card_number})`);
    });
    
    console.log('\n🖼️  CURRENT IMAGE FILES:');
    console.log('=======================');
    imageFiles.forEach((file, index) => {
        console.log(`${(index + 1).toString().padStart(2, '0')}. ${file}`);
    });
    
    console.log('\n🎯 NEXT STEPS:');
    console.log('==============');
    console.log('1. Copy the above data to Cursor');
    console.log('2. Ask Claude to match each official card name to its corresponding image filename');
    console.log('3. Claude will generate a rename mapping');
    console.log('4. Use that mapping to create the final rename script');
    
    // Step 4: Generate template for AI matching
    console.log('\n📝 TEMPLATE FOR AI MATCHING:');
    console.log('============================');
    console.log('/*');
    console.log('TASK: Match each official card name to its corresponding image filename');
    console.log('');
    console.log('OFFICIAL CARDS (in correct order 1-72):');
    officialCards.forEach((card, index) => {
        console.log(`${index + 1}. "${card.name}"`);
    });
    console.log('');
    console.log('CURRENT IMAGE FILES:');
    imageFiles.forEach((file, index) => {
        console.log(`${index + 1}. ${file}`);
    });
    console.log('');
    console.log('Please create a mapping like:');
    console.log('const RENAME_MAPPING = [');
    console.log('  { currentFile: "6pointpromo_XX.jpg", newFile: "6pointpromo_1.jpg", cardName: "Approaching Armada" },');
    console.log('  { currentFile: "6pointpromo_YY.jpg", newFile: "6pointpromo_2.jpg", cardName: "··Nehtali··" },');
    console.log('  // ... etc for all 72 cards');
    console.log('];');
    console.log('*/');
    
    db.close();
    
    console.log('\n✨ Ready for AI-powered cross-referencing!');
}

smart6PointsImageMatcher().catch(console.error);

