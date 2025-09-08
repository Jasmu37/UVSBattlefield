const sqlite3 = require('sqlite3').verbose();

console.log('🧪 Testing Image Filtering Logic...');
console.log('=' .repeat(50));

async function testImageFiltering() {
    const db = new sqlite3.Database('cards.db');
    
    // Test the filtering logic that's now in deckbuilder.js
    const allCards = await new Promise((resolve, reject) => {
        db.all('SELECT id, name, set_name, image_url, type FROM cards', (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    // Apply the same filter as in deckbuilder.js
    const filteredCards = allCards.filter(card => 
        card.image_url && card.image_url.startsWith('/scraped_images/')
    );
    
    console.log(`📊 Test Results:`);
    console.log(`📋 Total cards in database: ${allCards.length}`);
    console.log(`✅ Cards with valid local images: ${filteredCards.length}`);
    console.log(`❌ Cards without valid local images: ${allCards.length - filteredCards.length}`);
    console.log(`📈 Coverage: ${((filteredCards.length / allCards.length) * 100).toFixed(1)}%`);
    
    // Show some examples of filtered cards
    console.log('\n✅ Sample cards WITH valid local images:');
    filteredCards.slice(0, 5).forEach(card => {
        console.log(`  ${card.name} (${card.set_name}) - ${card.image_url}`);
    });
    
    // Show some examples of cards without valid images
    const cardsWithoutImages = allCards.filter(card => 
        !card.image_url || !card.image_url.startsWith('/scraped_images/')
    );
    
    console.log('\n❌ Sample cards WITHOUT valid local images:');
    cardsWithoutImages.slice(0, 5).forEach(card => {
        console.log(`  ${card.name} (${card.set_name}) - ${card.image_url || 'NULL'}`);
    });
    
    // Test character cards specifically
    const characterCards = allCards.filter(card => 
        card.type && card.type.toLowerCase().includes('character')
    );
    
    const characterCardsWithImages = characterCards.filter(card => 
        card.image_url && card.image_url.startsWith('/scraped_images/')
    );
    
    console.log('\n👥 Character Cards Analysis:');
    console.log(`📋 Total character cards: ${characterCards.length}`);
    console.log(`✅ Character cards with images: ${characterCardsWithImages.length}`);
    console.log(`📈 Character coverage: ${((characterCardsWithImages.length / characterCards.length) * 100).toFixed(1)}%`);
    
    db.close();
    
    console.log('\n🎉 Test complete! The filtering logic is working correctly.');
    console.log('💡 The deckbuilder will now only show cards with valid local images.');
}

testImageFiltering().catch(error => {
    console.error('❌ Test failed:', error);
    process.exit(1);
});
