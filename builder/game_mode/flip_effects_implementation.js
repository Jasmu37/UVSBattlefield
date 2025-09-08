
// FLIP EFFECT IMPLEMENTATION
function handleFlipEffect(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    // Damage modifiers
    if (text.includes('+1 damage') || text.includes('+2 damage') || text.includes('+3 damage') || 
        text.includes('+4 damage') || text.includes('+5 damage') || text.includes('+6 damage')) {
        let damageBonus = 0;
        if (text.includes('+1 damage')) damageBonus = 1;
        else if (text.includes('+2 damage')) damageBonus = 2;
        else if (text.includes('+3 damage')) damageBonus = 3;
        else if (text.includes('+4 damage')) damageBonus = 4;
        else if (text.includes('+5 damage')) damageBonus = 5;
        else if (text.includes('+6 damage')) damageBonus = 6;
        
        game.attackSequence.damageModifier += damageBonus;
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Attack gets +${damageBonus} damage!`);
        return true;
    }
    
    // Speed modifiers
    else if (text.includes('+1 speed') || text.includes('+2 speed') || text.includes('+3 speed') ||
             text.includes('-1 speed') || text.includes('-2 speed') || text.includes('-3 speed') || text.includes('-4 speed')) {
        let speedBonus = 0;
        if (text.includes('+1 speed')) speedBonus = 1;
        else if (text.includes('+2 speed')) speedBonus = 2;
        else if (text.includes('+3 speed')) speedBonus = 3;
        else if (text.includes('-1 speed')) speedBonus = -1;
        else if (text.includes('-2 speed')) speedBonus = -2;
        else if (text.includes('-3 speed')) speedBonus = -3;
        else if (text.includes('-4 speed')) speedBonus = -4;
        
        game.attackSequence.speedModifier += speedBonus;
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Attack gets ${speedBonus > 0 ? '+' : ''}${speedBonus} speed!`);
        return true;
    }
    
    // Draw effects
    else if (text.includes('draw') && text.includes('card')) {
        let drawAmount = 1; // Default
        if (text.includes('draw 2')) drawAmount = 2;
        else if (text.includes('draw 3')) drawAmount = 3;
        
        for (let i = 0; i < drawAmount; i++) {
            if (player.deck.length > 0) {
                const drawnCard = player.deck.pop();
                player.hand.push(drawnCard);
            } else {
                alert('No cards in deck to draw!');
                break;
            }
        }
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Drew ${drawAmount} card(s)!`);
        return true;
    }
    
    // Discard effects
    else if (text.includes('discard') && text.includes('card')) {
        let discardAmount = 1; // Default
        if (text.includes('discard 2')) discardAmount = 2;
        else if (text.includes('discard 3')) discardAmount = 3;
        
        if (player.hand.length >= discardAmount) {
            for (let i = 0; i < discardAmount; i++) {
                const discardedCard = player.hand.pop();
                player.discard.push(discardedCard);
            }
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Discarded ${discardAmount} card(s)!`);
        } else {
            alert(`Not enough cards in hand to discard ${discardAmount}!`);
            return false;
        }
        return true;
    }
    
    // Opponent effects
    else if (text.includes('opponent') || text.includes('rival')) {
        if (text.includes('flip') && text.includes('foundation')) {
            // Make opponent flip a foundation
            const opponentIndex = (playerIndex + 1) % 2;
            const opponent = game.players[opponentIndex];
            
            if (opponent.foundations.length > 0) {
                // For now, flip the first foundation
                const foundation = opponent.foundations[0];
                foundation.committed = !foundation.committed; // Toggle committed state
                alert(`Player ${playerIndex + 1} uses ${cardName}!
Flipped opponent's foundation: ${foundation.name}`);
            } else {
                alert('Opponent has no foundations to flip!');
            }
            return true;
        }
        else if (text.includes('lose') && text.includes('vitality')) {
            // Make opponent lose vitality
            const opponentIndex = (playerIndex + 1) % 2;
            const opponent = game.players[opponentIndex];
            
            // Extract vitality loss amount
            let vitalityLoss = 1; // Default
            if (text.includes('lose 2')) vitalityLoss = 2;
            else if (text.includes('lose 3')) vitalityLoss = 3;
            else if (text.includes('lose 4')) vitalityLoss = 4;
            else if (text.includes('lose 5')) vitalityLoss = 5;
            
            opponent.health -= vitalityLoss;
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Opponent loses ${vitalityLoss} vitality!`);
            return true;
        }
    }
    
    // Foundation effects
    else if (text.includes('foundation')) {
        if (text.includes('add') && text.includes('deck')) {
            // Add cards from discard to deck
            let addAmount = 1; // Default
            if (text.includes('up to 3')) addAmount = Math.min(3, player.discard.length);
            else if (text.includes('up to 2')) addAmount = Math.min(2, player.discard.length);
            
            if (player.discard.length > 0) {
                const cardsToAdd = player.discard.splice(-addAmount);
                player.deck.push(...cardsToAdd);
                alert(`Player ${playerIndex + 1} uses ${cardName}!
Added ${addAmount} card(s) from discard to deck!`);
            } else {
                alert('No cards in discard pile to add to deck!');
            }
            return true;
        }
        else if (text.includes('flip') && text.includes('foundation')) {
            // Flip one of your own foundations
            if (player.foundations.length > 0) {
                // For now, flip the first foundation
                const foundation = player.foundations[0];
                foundation.committed = !foundation.committed; // Toggle committed state
                alert(`Player ${playerIndex + 1} uses ${cardName}!
Flipped foundation: ${foundation.name}`);
            } else {
                alert('No foundations to flip!');
            }
            return true;
        }
    }
    
    // Both players effects
    else if (text.includes('both players')) {
        if (text.includes('discard') && text.includes('draw')) {
            // Both players discard and draw
            const opponentIndex = (playerIndex + 1) % 2;
            const opponent = game.players[opponentIndex];
            
            // Current player discards and draws
            if (player.hand.length > 0 && player.deck.length > 0) {
                const discardedCard = player.hand.pop();
                player.discard.push(discardedCard);
                const drawnCard = player.deck.pop();
                player.hand.push(drawnCard);
            }
            
            // Opponent discards and draws
            if (opponent.hand.length > 0 && opponent.deck.length > 0) {
                const discardedCard = opponent.hand.pop();
                opponent.discard.push(discardedCard);
                const drawnCard = opponent.deck.pop();
                opponent.hand.push(drawnCard);
            }
            
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Both players discarded and drew 1 card!`);
            return true;
        }
    }
    
    // Generic flip effect
    else {
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Flip effect: ${abilityText}`);
        return true;
    }
    
    return false;
}
