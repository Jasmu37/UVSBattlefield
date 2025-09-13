
// CANCEL EFFECT IMPLEMENTATION
// Cancel effects cancel opponent's abilities
function handleCancelEffect(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    // Global cancel tracking
    if (!game.cancelEffects) {
        game.cancelEffects = {
            cancelledAbilities: [],
            cancelActive: false
        };
    }
    
    // Set cancel mode active
    game.cancelEffects.cancelActive = true;
    
    // Determine what type of ability to cancel
    if (text.includes('enhance') || text.includes('enhance ability')) {
        // Cancel enhance abilities
        game.cancelEffects.cancelledAbilities.push('enhance');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's enhance abilities!`);
    }
    else if (text.includes('response') || text.includes('response ability')) {
        // Cancel response abilities
        game.cancelEffects.cancelledAbilities.push('response');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's response abilities!`);
    }
    else if (text.includes('foundation') || text.includes('foundation ability')) {
        // Cancel foundation abilities
        game.cancelEffects.cancelledAbilities.push('foundation');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's foundation abilities!`);
    }
    else if (text.includes('asset') || text.includes('asset ability')) {
        // Cancel asset abilities
        game.cancelEffects.cancelledAbilities.push('asset');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's asset abilities!`);
    }
    else if (text.includes('keyword') || text.includes('keyword ability')) {
        // Cancel keyword abilities
        game.cancelEffects.cancelledAbilities.push('keyword');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's keyword abilities!`);
    }
    else if (text.includes('form') || text.includes('form ability')) {
        // Cancel form abilities
        game.cancelEffects.cancelledAbilities.push('form');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's form abilities!`);
    }
    else if (text.includes('non-character') || text.includes('non character')) {
        // Cancel non-character abilities
        game.cancelEffects.cancelledAbilities.push('non-character');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's non-character abilities!`);
    }
    else {
        // Generic cancel effect
        game.cancelEffects.cancelledAbilities.push('generic');
        alert(`Player ${playerIndex + 1} uses ${cardName}!
Cancels opponent's abilities!`);
    }
    
    return true;
}

// Check if an ability should be cancelled
function shouldCancelAbility(abilityType, cardType = null) {
    if (!game.cancelEffects || !game.cancelEffects.cancelActive) {
        return false;
    }
    
    const cancelledAbilities = game.cancelEffects.cancelledAbilities;
    
    // Check specific ability types
    if (cancelledAbilities.includes(abilityType)) {
        return true;
    }
    
    // Check non-character abilities
    if (cancelledAbilities.includes('non-character') && cardType !== 'character') {
        return true;
    }
    
    // Check generic cancel
    if (cancelledAbilities.includes('generic')) {
        return true;
    }
    
    return false;
}

// Reset cancel effects at appropriate times
function resetCancelEffects() {
    if (game.cancelEffects) {
        game.cancelEffects.cancelledAbilities = [];
        game.cancelEffects.cancelActive = false;
    }
}

// Hook cancel checking into ability execution
function executeAbilityWithCancelCheck(abilityType, cardType, abilityFunction, ...args) {
    if (shouldCancelAbility(abilityType, cardType)) {
        console.log(`Ability cancelled: ${abilityType} from ${cardType}`);
        return false; // Ability is cancelled
    } else {
        return abilityFunction(...args); // Execute ability normally
    }
}
