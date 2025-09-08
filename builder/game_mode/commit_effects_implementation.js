
// COMMIT EFFECT IMPLEMENTATION
function handleCommitEffect(abilityText, cardName, playerIndex) {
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
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nAttack gets +${damageBonus} damage!`);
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
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nAttack gets ${speedBonus > 0 ? '+' : ''}${speedBonus} speed!`);
        return true;
    }
    
    // Check bonuses
    else if (text.includes('check') && (text.includes('+1') || text.includes('+2'))) {
        let checkBonus = 0;
        if (text.includes('+1')) checkBonus = 1;
        else if (text.includes('+2')) checkBonus = 2;
        
        if (!game.nextCheckBonus) {
            game.nextCheckBonus = {};
        }
        game.nextCheckBonus[playerIndex] = {
            bonus: checkBonus,
            source: cardName
        };
        
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nNext check gets +${checkBonus}!`);
        return true;
    }
    
    // Opponent effects
    else if (text.includes('opponent') || text.includes('rival')) {
        if (text.includes('commit') && text.includes('foundation')) {
            // Commit opponent's foundation
            const opponentIndex = (playerIndex + 1) % 2;
            const opponent = game.players[opponentIndex];
            
            if (opponent.foundations.length > 0) {
                // For now, commit the first foundation
                const foundation = opponent.foundations[0];
                foundation.committed = true;
                alert(`Player ${playerIndex + 1} uses ${cardName}!\nCommitted opponent's foundation: ${foundation.name}`);
            } else {
                alert('Opponent has no foundations to commit!');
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
            alert(`Player ${playerIndex + 1} uses ${cardName}!\nOpponent loses ${vitalityLoss} vitality!`);
            return true;
        }
    }
    
    // Card movement effects
    else if (text.includes('add') && text.includes('momentum')) {
        if (player.deck.length > 0) {
            const topCard = player.deck.pop();
            player.momentum.push(topCard);
            alert(`Player ${playerIndex + 1} uses ${cardName}!\nAdded ${topCard.name} to momentum!`);
        } else {
            alert('No cards in deck to add to momentum!');
        }
        return true;
    }
    else if (text.includes('draw') && text.includes('card')) {
        if (player.deck.length > 0) {
            const drawnCard = player.deck.pop();
            player.hand.push(drawnCard);
            alert(`Player ${playerIndex + 1} uses ${cardName}!\nDrew 1 card: ${drawnCard.name}`);
        } else {
            alert('No cards in deck to draw!');
        }
        return true;
    }
    
    // Generic commit effect
    else {
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCommit effect: ${abilityText}`);
        return true;
    }
    
    return false;
}
