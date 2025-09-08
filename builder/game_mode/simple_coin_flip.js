// Simple Coin Flip Function
// Integrated with UVS Game Mode

function flipCoin() {
    // Perform coin flip
    const result = Math.random() < 0.5 ? 'Heads' : 'Tails';
    const winner = Math.random() < 0.5 ? 'Player 1' : 'Player 2';
    
    // Display result
    alert(`🪙 Coin Flip Result:\nResult: ${result}\nWinner: ${winner}\n\n${winner} goes first!\n\nProceeding to Mulligan Phase...`);
    
    // Store winner in the game
    if (window.uvsGame) {
        window.uvsGame.coinFlipWinner = winner;
        window.uvsGame.activePlayer = winner === 'Player 1' ? 0 : 1;
        console.log(`🎯 Coin flip winner: ${winner} (Player ${window.uvsGame.activePlayer + 1})`);
        
        // Auto-proceed to mulligan phase
        setTimeout(() => {
            console.log('🔄 AUTO-PROCEEDING TO MULLIGAN PHASE...');
            startMulliganPhase();
        }, 1500);
    }
}

// Make coin flip function globally available
window.flipCoin = flipCoin;
