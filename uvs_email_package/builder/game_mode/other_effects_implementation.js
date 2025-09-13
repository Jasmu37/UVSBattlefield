
// OTHER ENHANCE EFFECT IMPLEMENTATION
// Handles the remaining 12 complex enhance effects
function handleOtherEffect(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    // Future Poolside Date: Gain 2 vitality
    if (text.includes('gain 2 vitality') && text.includes('discard pile')) {
        player.health += 2;
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Gained 2 vitality!`);
        return true;
    }
    
    // Cage of Hell: Add to momentum during End Phase
    else if (text.includes('add this card to your momentum during the end phase')) {
        // Store effect to trigger during End Phase
        if (!game.endPhaseEffects) game.endPhaseEffects = [];
        game.endPhaseEffects.push({
            type: 'addToMomentum',
            cardName: cardName,
            playerIndex: playerIndex
        });
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Will add to momentum during End Phase.`);
        return true;
    }
    
    // Straight Arrow: Discard top 4, add 1 Ranged attack to hand
    else if (text.includes('discard the top 4 cards') && text.includes('ranged attack')) {
        // Discard top 4 cards
        const discardedCards = [];
        for (let i = 0; i < 4; i++) {
            if (player.deck.length > 0) {
                discardedCards.push(player.deck.pop());
            }
        }
        
        // Find Ranged attacks in discarded cards
        const rangedAttacks = discardedCards.filter(card => 
            card.type === 'Attack' && card.attack && card.attack.zone === 'Ranged'
        );
        
        if (rangedAttacks.length > 0) {
            const rangedAttack = rangedAttacks[0];
            player.hand.push(rangedAttack);
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Discarded 4 cards and added ${rangedAttack.name} to hand!`);
        } else {
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Discarded 4 cards but no Ranged attacks found.`);
        }
        
        // Add remaining cards to discard
        player.discard.push(...discardedCards);
        return true;
    }
    
    // Serving the Outworld: (6+) +2 or -1 damage
    else if (text.includes('(6+)') && text.includes('+2 or -1 damage')) {
        // For now, apply +2 damage (could add choice later)
        game.attackSequence.damageModifier += 2;
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Attack gets +2 damage!`);
        return true;
    }
    
    // We are Many: (6+) opponent discards 1 momentum
    else if (text.includes('(6+)') && text.includes('opponent discards 1 momentum')) {
        const opponentIndex = (playerIndex + 1) % 2;
        const opponent = game.players[opponentIndex];
        
        if (opponent.momentum.length > 0) {
            const discardedMomentum = opponent.momentum.pop();
            opponent.discard.push(discardedMomentum);
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Opponent discards ${discardedMomentum.name} from momentum!`);
        } else {
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Opponent has no momentum to discard!`);
        }
        return true;
    }
    
    // We are Many: [Once per turn] opponent gains resource symbol
    else if (text.includes('[once per turn]') && text.includes('resource symbol')) {
        // For now, just alert (resource symbols not fully implemented)
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Opponent gains 1 resource symbol of your choice.`);
        return true;
    }
    
    // Rapid Strikes: Name card type, opponent reveals, change zone
    else if (text.includes('name a card type') && text.includes('reveals 1 random card')) {
        // For now, just change zone to high (could add card type naming later)
        if (game.attackSequence && game.attackSequence.currentAttack) {
            game.attackSequence.currentAttack.attack.zone = 'High';
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Attack zone changed to High!`);
        }
        return true;
    }
    
    // Biles Lunges: Discard 1 momentum, ready 1 asset
    else if (text.includes('discard 1 momentum') && text.includes('ready 1 asset')) {
        if (player.momentum.length > 0) {
            const discardedMomentum = player.momentum.pop();
            player.discard.push(discardedMomentum);
            
            // Ready first asset (could add choice later)
            const assets = player.cardPool.filter(card => card.type === 'Asset');
            if (assets.length > 0) {
                assets[0].committed = false;
                alert(`Player ${playerIndex + 1} uses ${cardName}!
Discarded ${discardedMomentum.name} and readied ${assets[0].name}!`);
            } else {
                alert(`Player ${playerIndex + 1} uses ${cardName}!
Discarded ${discardedMomentum.name} but no assets to ready!`);
            }
        } else {
            alert(`Player ${playerIndex + 1} uses ${cardName}!
No momentum to discard!`);
        }
        return true;
    }
    
    // Jagan Binding: Discard 1 momentum, if deals damage add from discard to momentum
    else if (text.includes('discard 1 momentum') && text.includes('if this attack deals damage')) {
        if (player.momentum.length > 0) {
            const discardedMomentum = player.momentum.pop();
            player.discard.push(discardedMomentum);
            
            // Store conditional effect
            if (!game.conditionalEffects) game.conditionalEffects = {};
            if (!game.conditionalEffects[playerIndex]) game.conditionalEffects[playerIndex] = [];
            
            game.conditionalEffects[playerIndex].push({
                condition: 'attackDealsDamage',
                effect: 'addFromDiscardToMomentum',
                source: cardName
            });
            
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Discarded ${discardedMomentum.name}. If attack deals damage, will add card from discard to momentum.`);
        } else {
            alert(`Player ${playerIndex + 1} uses ${cardName}!
No momentum to discard!`);
        }
        return true;
    }
    
    // Bat Strike: If deals damage, opponent loses X health (X = cards they discarded)
    else if (text.includes('if this attack deals damage') && text.includes('loses x health')) {
        // Store conditional effect
        if (!game.conditionalEffects) game.conditionalEffects = {};
        if (!game.conditionalEffects[playerIndex]) game.conditionalEffects[playerIndex] = [];
        
        game.conditionalEffects[playerIndex].push({
            condition: 'attackDealsDamage',
            effect: 'opponentLosesHealthBasedOnDiscard',
            source: cardName
        });
        
        alert(`Player ${playerIndex + 1} uses ${cardName}!
If attack deals damage, opponent will lose health based on cards they discarded this turn.`);
        return true;
    }
    
    // Tele-Choke: (6+) +6 damage
    else if (text.includes('(6+)') && text.includes('+6 damage')) {
        game.attackSequence.damageModifier += 6;
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Attack gets +6 damage!`);
        return true;
    }
    
    // Acheron & Nirvana: [Once per turn] ready 1 foundation
    else if (text.includes('[once per turn]') && text.includes('ready 1 foundation')) {
        // Ready first unreadied foundation (could add choice later)
        const unreadiedFoundations = player.foundations.filter(foundation => foundation.committed);
        if (unreadiedFoundations.length > 0) {
            unreadiedFoundations[0].committed = false;
            alert(`Player ${playerIndex + 1} uses ${cardName}!
Readied ${unreadiedFoundations[0].name}!`);
        } else {
            alert(`Player ${playerIndex + 1} uses ${cardName}!
No foundations to ready!`);
        }
        return true;
    }
    
    // Generic other effect
    else {
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Other effect: ${abilityText}`);
        return true;
    }
    
    return false;
}

// Handle End Phase effects
function processEndPhaseEffects() {
    if (game.endPhaseEffects && game.endPhaseEffects.length > 0) {
        game.endPhaseEffects.forEach(effect => {
            if (effect.type === 'addToMomentum') {
                const player = game.players[effect.playerIndex];
                // Find the card in the player's zones and add to momentum
                // This would need more specific implementation based on card location
                alert(`End Phase: ${effect.cardName} added to momentum.`);
            }
        });
        game.endPhaseEffects = []; // Clear processed effects
    }
}

// Enhanced conditional effects processing
function processConditionalEffects(condition, eventData) {
    if (game.conditionalEffects) {
        Object.keys(game.conditionalEffects).forEach(playerIndex => {
            const effects = game.conditionalEffects[playerIndex];
            const effectsToProcess = effects.filter(effect => effect.condition === condition);
            
            effectsToProcess.forEach(effect => {
                const player = game.players[playerIndex];
                
                if (effect.effect === 'addFromDiscardToMomentum') {
                    if (player.discard.length > 0) {
                        const cardToAdd = player.discard.pop();
                        player.momentum.push(cardToAdd);
                        alert(`Conditional effect: ${cardToAdd.name} added to momentum from ${effect.source}.`);
                    }
                }
                else if (effect.effect === 'opponentLosesHealthBasedOnDiscard') {
                    const opponentIndex = (playerIndex + 1) % 2;
                    const opponent = game.players[opponentIndex];
                    // This would need tracking of cards discarded this turn
                    const healthLoss = 1; // Placeholder
                    opponent.health -= healthLoss;
                    alert(`Conditional effect: Opponent loses ${healthLoss} health from ${effect.source}.`);
                }
            });
            
            // Remove processed effects
            game.conditionalEffects[playerIndex] = effects.filter(effect => effect.condition !== condition);
        });
    }
}
