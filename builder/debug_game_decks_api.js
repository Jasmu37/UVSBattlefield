const fs = require('fs');
const path = require('path');

console.log('🔍 Debugging /api/game-decks Endpoint');
console.log('===================================');

const gameDecksDir = path.join(__dirname, 'game_decks');

try {
    console.log(`📁 Checking directory: ${gameDecksDir}`);
    
    if (!fs.existsSync(gameDecksDir)) {
        console.log('❌ game_decks directory does not exist');
        process.exit(1);
    }
    
    console.log('✅ game_decks directory exists');
    
    const allFiles = fs.readdirSync(gameDecksDir);
    console.log(`📄 All files in directory: ${allFiles.length}`);
    allFiles.forEach(file => console.log(`   - ${file}`));
    
    const deckFiles = allFiles.filter(file => file.endsWith('_deck.json'));
    console.log(`\n🎯 Deck files found: ${deckFiles.length}`);
    
    deckFiles.forEach((file, index) => {
        console.log(`\n📦 Processing deck ${index + 1}: ${file}`);
        
        try {
            const filePath = path.join(gameDecksDir, file);
            const stats = fs.statSync(filePath);
            console.log(`   📊 File size: ${stats.size} bytes`);
            console.log(`   📅 Modified: ${stats.mtime}`);
            
            const deckData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
            console.log(`   📝 Raw deck structure:`, Object.keys(deckData));
            
            // Test the exact server logic
            const name = deckData.name;
            const character = deckData.character?.[0]?.name || 'Unknown';
            const totalCards = (deckData.foundations?.length || 0) + 
                              (deckData.attacks?.length || 0) + 
                              (deckData.actions?.length || 0) + 
                              (deckData.assets?.length || 0);
            
            console.log(`   ✅ name: "${name}"`);
            console.log(`   ✅ character: "${character}"`);
            console.log(`   ✅ totalCards: ${totalCards}`);
            
            const result = {
                name: name,
                filename: file,
                character: character,
                totalCards: totalCards,
                created: stats.mtime
            };
            
            console.log(`   🎉 Successfully processed: ${JSON.stringify(result, null, 2)}`);
            
        } catch (fileError) {
            console.log(`   ❌ Error processing ${file}:`, fileError.message);
            console.log(`   🔍 Error details:`, fileError);
        }
    });
    
    console.log('\n📊 Summary:');
    console.log(`   Total files: ${allFiles.length}`);
    console.log(`   Deck files: ${deckFiles.length}`);
    console.log('\n🚀 If all decks processed successfully, the server issue is elsewhere.');
    
} catch (error) {
    console.log('❌ Fatal error:', error.message);
    console.log('🔍 Error details:', error);
}

