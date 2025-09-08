
// REMOVE EFFECT IMPLEMENTATION
// Remove effects happen BEFORE the enhance step in UVS
function handleRemoveEffect(abilityText, cardName, playerIndex) {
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
    
    // Opponent effects
    else if (text.includes('opponent') || text.includes('rival')) {
        if (text.includes('remove') && text.includes('foundation')) {
            // Remove opponent's foundation
            const opponentIndex = (playerIndex + 1) % 2;
            const opponent = game.players[opponentIndex];
            
            if (opponent.foundations.length > 0) {
                // For now, remove the first foundation
                const removedFoundation = opponent.foundations.shift();
                opponent.removed.push(removedFoundation);
                alert(`Player ${playerIndex + 1} uses ${cardName}!
Removed opponent's foundation: ${removedFoundation.name}`);
            } else {
                alert('Opponent has no foundations to remove!');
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
        if (text.includes('remove') && text.includes('foundation')) {
            // Remove one of your own foundations
            if (player.foundations.length > 0) {
                // For now, remove the first foundation
                const removedFoundation = player.foundations.shift();
                player.removed.push(removedFoundation);
                alert(`Player ${playerIndex + 1} uses ${cardName}!
Removed foundation: ${removedFoundation.name}`);
            } else {
                alert('No foundations to remove!');
            }
            return true;
        }
        else if (text.includes('add') && text.includes('deck')) {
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
    }
    
    // Card movement effects
    else if (text.includes('add') && text.includes('momentum')) {
        if (player.deck.length > 0) {
            const topCard = player.deck.pop();
            player.momentum.push(topCard);
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Added ${topCard.name} to momentum!`);
        } else {
            alert('No cards in deck to add to momentum!');
        }
        return true;
    }
    else if (text.includes('draw') && text.includes('card')) {
        if (player.deck.length > 0) {
            const drawnCard = player.deck.pop();
            player.hand.push(drawnCard);
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Drew 1 card: ${drawnCard.name}`);
        } else {
            alert('No cards in deck to draw!');
        }
        return true;
    }
    
    // Generic remove effect
    else {
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Remove effect: ${abilityText}`);
        return true;
    }
    
    return false;
}
