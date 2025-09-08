// Browser Debug Script - Copy and paste this into the browser console
// when you're on the game_mode.html page

console.log('🔍 UVS Game Mode Browser Debug');
console.log('=============================');

function debugGameState() {
    console.log('\n📊 Current Game State:');
    
    // Check if game engine exists
    if (typeof window.uvsGame !== 'undefined') {
        console.log('✅ Game engine found:', window.uvsGame);
        console.log('🎮 Game state:', window.uvsGame.gameState);
        console.log('👥 Players:', window.uvsGame.players?.length || 0);
        console.log('📚 Card database size:', Object.keys(window.uvsGame.cardDatabase || {}).length);
        
        if (window.uvsGame.players) {
            window.uvsGame.players.forEach((player, index) => {
                console.log(`👤 Player ${index + 1}:`);
                console.log(`   Character:`, player.character?.cards?.length || 0);
                console.log(`   Deck:`, player.deck?.cards?.length || 0);
                console.log(`   Hand:`, player.hand?.length || 0);
                console.log(`   Stage:`, player.stage?.cards?.length || 0);
                console.log(`   Foundations:`, player.foundations?.cards?.length || 0);
                
                if (player.hand && player.hand.length > 0) {
                    console.log(`   Hand cards:`, player.hand.map(c => {
                        const cardData = window.uvsGame.cardDatabase[c.id] || c;
                        return cardData.name || `Unknown ${c.id}`;
                    }));
                }
            });
        }
    } else {
        console.log('❌ Game engine not found');
    }
    
    // Check if UI controller exists
    if (typeof window.uiController !== 'undefined') {
        console.log('✅ UI controller found:', window.uiController);
    } else {
        console.log('❌ UI controller not found');
    }
    
    // Check DOM elements
    console.log('\n🎨 DOM Elements:');
    const handCards = document.getElementById('hand-cards');
    console.log('hand-cards element:', handCards ? '✅ Found' : '❌ Missing');
    
    const p1Deck = document.getElementById('p1-deck');
    console.log('p1-deck element:', p1Deck ? '✅ Found' : '❌ Missing');
    
    const p2Deck = document.getElementById('p2-deck');
    console.log('p2-deck element:', p2Deck ? '✅ Found' : '❌ Missing');
    
    // Check URL parameters
    console.log('\n🔗 URL Parameters:');
    const urlParams = new URLSearchParams(window.location.search);
    const player1Deck = urlParams.get('player1');
    const player2Deck = urlParams.get('player2');
    console.log('player1:', player1Deck || 'Not set');
    console.log('player2:', player2Deck || 'Not set');
}

function forceUpdateDisplay() {
    console.log('\n🔄 Force updating display...');
    if (window.uiController && window.uiController.updateDisplay) {
        window.uiController.updateDisplay();
        console.log('✅ Display update called');
    } else {
        console.log('❌ Cannot update display - UI controller not ready');
    }
}

function testHandDisplay() {
    console.log('\n🎴 Testing hand display...');
    if (window.uiController && window.uiController.updateHandDisplay) {
        window.uiController.updateHandDisplay();
        console.log('✅ Hand display update called');
    } else {
        console.log('❌ Cannot update hand display - UI controller not ready');
    }
}

function checkHandHTML() {
    console.log('\n📝 Checking hand HTML:');
    const handCards = document.getElementById('hand-cards');
    if (handCards) {
        console.log('Hand HTML length:', handCards.innerHTML.length);
        console.log('Hand HTML preview:', handCards.innerHTML.substring(0, 200) + '...');
    } else {
        console.log('❌ hand-cards element not found');
    }
}

function simulateGameStart() {
    console.log('\n🚀 Simulating game start...');
    if (window.uvsGame && window.uvsGame.startGame) {
        window.uvsGame.startGame();
        console.log('✅ Game start called');
        
        setTimeout(() => {
            console.log('⏱️ After 2 seconds:');
            debugGameState();
            forceUpdateDisplay();
            checkHandHTML();
        }, 2000);
    } else {
        console.log('❌ Cannot start game - game engine not ready');
    }
}

// Run initial debug
debugGameState();

// Provide helper functions
window.debugGameState = debugGameState;
window.forceUpdateDisplay = forceUpdateDisplay;
window.testHandDisplay = testHandDisplay;
window.checkHandHTML = checkHandHTML;
window.simulateGameStart = simulateGameStart;

console.log('\n🛠️ Debug functions available:');
console.log('- debugGameState() - Show current game state');
console.log('- forceUpdateDisplay() - Force UI update');
console.log('- testHandDisplay() - Test hand display specifically');
console.log('- checkHandHTML() - Check hand HTML content');
console.log('- simulateGameStart() - Start the game manually');

console.log('\n💡 Quick test sequence:');
console.log('1. debugGameState()');
console.log('2. simulateGameStart()');
console.log('3. Wait 2 seconds, then check results');

