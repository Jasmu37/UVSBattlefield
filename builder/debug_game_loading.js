// Debug script to test game loading flow
console.log('🔍 UVS Game Loading Debug Script');
console.log('================================');

// Simulate the game loading process
async function debugGameLoading() {
    try {
        // Test 1: Check if deck files exist and are readable
        console.log('\n📦 Test 1: Checking deck files...');
        
        const fs = require('fs');
        const path = require('path');
        const gameDecksDir = path.join(__dirname, 'game_decks');
        
        const deckFiles = fs.readdirSync(gameDecksDir).filter(f => f.endsWith('_deck.json'));
        console.log(`✅ Found ${deckFiles.length} deck files`);
        
        // Test the first two decks (simulate player 1 and player 2)
        if (deckFiles.length >= 2) {
            const deck1 = deckFiles[0];
            const deck2 = deckFiles[1];
            
            console.log(`🎯 Testing with: Player 1 = ${deck1}, Player 2 = ${deck2}`);
            
            // Load deck 1
            const deck1Data = JSON.parse(fs.readFileSync(path.join(gameDecksDir, deck1), 'utf8'));
            console.log(`📊 Deck 1 structure:`, Object.keys(deck1Data));
            console.log(`👤 Deck 1 character:`, deck1Data.character?.[0]?.name || 'Unknown');
            console.log(`🏗️  Deck 1 foundations:`, deck1Data.foundations?.length || 0);
            console.log(`⚔️  Deck 1 attacks:`, deck1Data.attacks?.length || 0);
            console.log(`🎯 Deck 1 actions:`, deck1Data.actions?.length || 0);
            console.log(`💎 Deck 1 assets:`, deck1Data.assets?.length || 0);
            
            // Load deck 2
            const deck2Data = JSON.parse(fs.readFileSync(path.join(gameDecksDir, deck2), 'utf8'));
            console.log(`📊 Deck 2 structure:`, Object.keys(deck2Data));
            console.log(`👤 Deck 2 character:`, deck2Data.character?.[0]?.name || 'Unknown');
            console.log(`🏗️  Deck 2 foundations:`, deck2Data.foundations?.length || 0);
            console.log(`⚔️  Deck 2 attacks:`, deck2Data.attacks?.length || 0);
            console.log(`🎯 Deck 2 actions:`, deck2Data.actions?.length || 0);
            console.log(`💎 Deck 2 assets:`, deck2Data.assets?.length || 0);
            
            // Test 2: Check game URL construction
            console.log('\n🔗 Test 2: Game URL construction...');
            const gameUrl = `http://localhost:3000/game_mode/game_mode.html?player1=${encodeURIComponent(deck1)}&player2=${encodeURIComponent(deck2)}`;
            console.log(`🎯 Game URL would be:`, gameUrl);
            
            // Test 3: Check if character hand sizes are valid
            console.log('\n👋 Test 3: Character hand sizes...');
            const char1 = deck1Data.character?.[0];
            const char2 = deck2Data.character?.[0];
            
            if (char1) {
                const handSize1 = char1.hand_size || 7;
                console.log(`👤 ${char1.name} hand size: ${handSize1}`);
                
                if (deck1Data.foundations && deck1Data.attacks && deck1Data.actions && deck1Data.assets) {
                    const totalCards = deck1Data.foundations.length + deck1Data.attacks.length + 
                                     deck1Data.actions.length + deck1Data.assets.length;
                    console.log(`📦 Total deck 1 cards: ${totalCards}`);
                    
                    if (totalCards >= handSize1) {
                        console.log(`✅ Deck 1 has enough cards for opening hand`);
                    } else {
                        console.log(`❌ Deck 1 has too few cards (${totalCards}) for opening hand (${handSize1})`);
                    }
                }
            }
            
            if (char2) {
                const handSize2 = char2.hand_size || 7;
                console.log(`👤 ${char2.name} hand size: ${handSize2}`);
                
                if (deck2Data.foundations && deck2Data.attacks && deck2Data.actions && deck2Data.assets) {
                    const totalCards = deck2Data.foundations.length + deck2Data.attacks.length + 
                                     deck2Data.actions.length + deck2Data.assets.length;
                    console.log(`📦 Total deck 2 cards: ${totalCards}`);
                    
                    if (totalCards >= handSize2) {
                        console.log(`✅ Deck 2 has enough cards for opening hand`);
                    } else {
                        console.log(`❌ Deck 2 has too few cards (${totalCards}) for opening hand (${handSize2})`);
                    }
                }
            }
            
            // Test 4: Check if image URLs are valid
            console.log('\n🖼️  Test 4: Image URL validation...');
            
            const checkImageUrl = (card, cardName) => {
                if (card.image_url) {
                    if (card.image_url.startsWith('/scraped_images/') || card.image_url.startsWith('final_images/')) {
                        console.log(`✅ ${cardName}: Valid local image URL`);
                        return true;
                    } else {
                        console.log(`⚠️  ${cardName}: Image URL might be external: ${card.image_url}`);
                        return false;
                    }
                } else {
                    console.log(`❌ ${cardName}: No image URL`);
                    return false;
                }
            };
            
            if (char1) checkImageUrl(char1, char1.name);
            if (char2) checkImageUrl(char2, char2.name);
            
            // Sample a few cards from each deck
            if (deck1Data.foundations?.length > 0) {
                checkImageUrl(deck1Data.foundations[0], `Deck 1 Foundation: ${deck1Data.foundations[0].name}`);
            }
            if (deck2Data.foundations?.length > 0) {
                checkImageUrl(deck2Data.foundations[0], `Deck 2 Foundation: ${deck2Data.foundations[0].name}`);
            }
            
            console.log('\n🎉 Debug Summary:');
            console.log('================');
            console.log('✅ All basic checks completed');
            console.log('🚀 Ready to test in browser!');
            console.log('\n💡 Next steps:');
            console.log('1. Start server: node server.js');
            console.log('2. Open launcher: http://localhost:3000/game_mode_launcher.html');
            console.log('3. Select these decks and launch the game');
            console.log('4. Check browser console for game loading logs');
            
        } else {
            console.log('❌ Need at least 2 deck files to test');
        }
        
    } catch (error) {
        console.error('❌ Debug error:', error);
    }
}

debugGameLoading();

