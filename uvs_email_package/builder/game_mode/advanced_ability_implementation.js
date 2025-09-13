// Advanced Ability Implementation for SC1 Mitsurugi Deck
// This file contains all the missing functionality identified

// ===== BLITZ SYSTEM =====
function handleBlitzAbility(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    if (text.includes('blitz: if you have gained health this turn, draw 1 card')) {
        if (player.healthGainedThisTurn > 0) {
            drawCard(playerIndex, 1);
            alert(`Blitz: ${cardName} - Drew 1 card due to health gained this turn.`);
        }
        
        if (text.includes('if you are at maximum health')) {
            const maxHealth = player.character.health || 22;
            if (player.health >= maxHealth) {
                // Add +1 speed and +1 damage to current attack
                if (game.currentAttack && game.currentAttack.playerIndex === playerIndex) {
                    game.currentAttack.speed += 1;
                    game.currentAttack.damage += 1;
                    alert(`Blitz: ${cardName} - Attack gets +1 speed and +1 damage (max health).`);
                }
            }
        }
        return true;
    }
    
    if (text.includes('blitz: if your rival has more foundations than you, draw 1 card')) {
        const rivalIndex = playerIndex === 0 ? 1 : 0;
        const rival = game.players[rivalIndex];
        if (rival.foundations.length > player.foundations.length) {
            drawCard(playerIndex, 1);
            alert(`Blitz: ${cardName} - Drew 1 card (rival has more foundations).`);
        }
        return true;
    }
    
    if (text.includes('blitz: add 1 attack from your discard pile to your card pool')) {
        const discardAttacks = player.discard.filter(card => card.type === 'Attack');
        if (discardAttacks.length > 0) {
            const attack = discardAttacks[0];
            player.discard = player.discard.filter(card => card.id !== attack.id);
            player.cardPool.push(attack);
            alert(`Blitz: ${cardName} - Added attack from discard to card pool.`);
        }
        return true;
    }
    
    if (text.includes('blitz: if you have 3 or more cards in your card pool, build all face down cards')) {
        if (player.cardPool.length >= 3) {
            // Schedule face down cards to be built during end phase
            if (!game.endPhaseEffects) game.endPhaseEffects = [];
            game.endPhaseEffects.push({
                type: 'buildFaceDownCards',
                playerIndex: playerIndex,
                cardName: cardName
            });
            alert(`Blitz: ${cardName} - Face down cards will be built during End Phase.`);
        }
        return true;
    }
    
    if (text.includes('blitz sacrifice 1 foundation')) {
        // This will be handled during the sacrifice phase
        if (!game.sacrificeEffects) game.sacrificeEffects = [];
        game.sacrificeEffects.push({
            type: 'rageCounterMomentum',
            playerIndex: playerIndex,
            cardName: cardName
        });
        return true;
    }
    
    if (text.includes('blitz: add 1 rage counter to your character')) {
        if (!player.rageCounters) player.rageCounters = 0;
        player.rageCounters += 1;
        
        if (text.includes('if there are 5 or more rage counters')) {
            if (player.rageCounters >= 5) {
                // Add Stun: 2 to current attack
                if (game.currentAttack && game.currentAttack.playerIndex === playerIndex) {
                    if (!game.currentAttack.stun) game.currentAttack.stun = 0;
                    game.currentAttack.stun += 2;
                    alert(`Blitz: ${cardName} - Attack gains Stun: 2 (5+ rage counters).`);
                }
            }
        }
        alert(`Blitz: ${cardName} - Added 1 rage counter (total: ${player.rageCounters}).`);
        return true;
    }
    
    if (text.includes('blitz: if you have a {attackhigh} attack in your card pool')) {
        const hasHighAttack = player.cardPool.some(card => card.type === 'Attack' && card.attack && card.attack.zone === 'high');
        if (hasHighAttack) {
            if (game.currentAttack && game.currentAttack.playerIndex === playerIndex) {
                game.currentAttack.damage += 3;
                alert(`Blitz: ${cardName} - Attack gets +3 damage (high attack in pool).`);
            }
        }
        
        if (text.includes('if you have a {attacklow} attack in your card pool')) {
            const hasLowAttack = player.cardPool.some(card => card.type === 'Attack' && card.attack && card.attack.zone === 'low');
            if (hasLowAttack) {
                const rivalIndex = playerIndex === 0 ? 1 : 0;
                const rival = game.players[rivalIndex];
                rival.momentum = Math.max(0, rival.momentum - 2);
                alert(`Blitz: ${cardName} - Rival spends 2 momentum (low attack in pool).`);
            }
        }
        return true;
    }
    
    return false;
}

// ===== FORM ABILITIES =====
function handleFormAbility(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    if (text.includes('form: add 1 rage counter to your character for each of your momentum')) {
        if (!player.rageCounters) player.rageCounters = 0;
        const rageToAdd = player.momentum;
        player.rageCounters += rageToAdd;
        drawCard(playerIndex, 1);
        alert(`Form: ${cardName} - Added ${rageToAdd} rage counters and drew 1 card.`);
        return true;
    }
    
    return false;
}

// ===== PROGRESSIVE DIFFICULTY TRACKING =====
function handleProgressiveDifficulty(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    if (text.includes('does not count toward progressive difficulty')) {
        if (!player.cardsPlayedThisTurn) player.cardsPlayedThisTurn = [];
        if (!player.cardsPlayedThisTurn.includes(cardName)) {
            // First copy played this turn, doesn't count toward progressive difficulty
            player.progressiveDifficultyExempt = true;
            alert(`Progressive Difficulty: ${cardName} - First copy this turn, exempt from progressive difficulty.`);
        }
        return true;
    }
    
    return false;
}

// ===== SACRIFICE MECHANICS =====
function handleSacrificeAbility(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    if (text.includes('enhance [rival\'s turn] sacrifice: if you have lost health this enhance step')) {
        if (game.currentPhase === 'enhance' && game.currentPlayer !== playerIndex) {
            // Check if player lost health this enhance step
            if (player.healthLostThisEnhanceStep > 0) {
                // Find a Fury attack in card pool
                const furyAttack = player.cardPool.find(card => 
                    card.type === 'Attack' && 
                    card.attack && 
                    card.attack.zone === 'fury'
                );
                if (furyAttack) {
                    player.cardPool = player.cardPool.filter(card => card.id !== furyAttack.id);
                    player.hand.push(furyAttack);
                    alert(`Sacrifice: ${cardName} - Added Fury attack from card pool to hand.`);
                }
            }
        }
        return true;
    }
    
    return false;
}

// ===== BUILD FACE DOWN CARDS =====
function processBuildFaceDownCards() {
    if (game.endPhaseEffects) {
        const buildEffects = game.endPhaseEffects.filter(effect => effect.type === 'buildFaceDownCards');
        buildEffects.forEach(effect => {
            const player = game.players[effect.playerIndex];
            const faceDownCards = player.cardPool.filter(card => card.faceDown);
            
            faceDownCards.forEach(card => {
                card.faceDown = false;
            });
            
            if (faceDownCards.length > 0) {
                alert(`End Phase: ${effect.cardName} - Built ${faceDownCards.length} face down cards.`);
            }
        });
        
        // Remove processed effects
        game.endPhaseEffects = game.endPhaseEffects.filter(effect => effect.type !== 'buildFaceDownCards');
    }
}

// ===== ATTACK TYPE TRACKING =====
function getAttackType(card) {
    if (!card.attack) return null;
    
    // Check for specific attack types
    if (card.attack.zone === 'fury') return 'fury';
    if (card.attack.zone === 'kick') return 'kick';
    if (card.attack.zone === 'punch') return 'punch';
    if (card.attack.zone === 'high') return 'high';
    if (card.attack.zone === 'low') return 'low';
    
    return null;
}

// ===== POWERFUL ABILITY =====
function handlePowerfulAbility(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    
    if (text.includes('powerful: 3')) {
        if (game.currentAttack && game.currentAttack.playerIndex === playerIndex) {
            if (!game.currentAttack.powerful) game.currentAttack.powerful = 0;
            game.currentAttack.powerful += 3;
            alert(`Powerful: ${cardName} - Attack gains Powerful: 3.`);
        }
        return true;
    }
    
    return false;
}

// ===== STUN MECHANICS =====
function applyStunEffect(attack, targetPlayerIndex) {
    if (attack.stun && attack.stun > 0) {
        const targetPlayer = game.players[targetPlayerIndex];
        // Stun effect: target player skips their next draw phase
        if (!targetPlayer.stunned) targetPlayer.stunned = 0;
        targetPlayer.stunned += attack.stun;
        alert(`Stun: Target player is stunned for ${attack.stun} turns.`);
    }
}

// ===== RAGE COUNTER MOMENTUM =====
function handleRageCounterMomentum(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    if (text.includes('remove rage counters from your character as though you were spending momentum')) {
        // Allow spending rage counters as momentum for Powerful ability
        if (!player.rageCounters) player.rageCounters = 0;
        if (player.rageCounters > 0) {
            const rageToSpend = Math.min(player.rageCounters, 3); // Assuming Powerful: 3
            player.rageCounters -= rageToSpend;
            alert(`Rage Counter Momentum: ${cardName} - Spent ${rageToSpend} rage counters as momentum.`);
        }
        return true;
    }
    
    return false;
}

// ===== CLEAR CARD POOL =====
function handleClearCardPool(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    if (text.includes('clear 1 non-attack card from your card pool')) {
        const nonAttackCards = player.cardPool.filter(card => card.type !== 'Attack');
        if (nonAttackCards.length > 0) {
            const cardToRemove = nonAttackCards[0];
            player.cardPool = player.cardPool.filter(card => card.id !== cardToRemove.id);
            player.discard.push(cardToRemove);
            alert(`Clear Card Pool: ${cardName} - Cleared 1 non-attack card from card pool.`);
        }
        return true;
    }
    
    return false;
}

// ===== MAIN INTEGRATION FUNCTION =====
function handleAdvancedAbility(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    
    // Check for Blitz abilities
    if (text.includes('blitz')) {
        return handleBlitzAbility(abilityText, cardName, playerIndex);
    }
    
    // Check for Form abilities
    if (text.includes('form:')) {
        return handleFormAbility(abilityText, cardName, playerIndex);
    }
    
    // Check for Progressive Difficulty
    if (text.includes('progressive difficulty')) {
        return handleProgressiveDifficulty(abilityText, cardName, playerIndex);
    }
    
    // Check for Sacrifice abilities
    if (text.includes('sacrifice')) {
        return handleSacrificeAbility(abilityText, cardName, playerIndex);
    }
    
    // Check for Powerful ability
    if (text.includes('powerful')) {
        return handlePowerfulAbility(abilityText, cardName, playerIndex);
    }
    
    // Check for Rage Counter Momentum
    if (text.includes('rage counter') && text.includes('momentum')) {
        return handleRageCounterMomentum(abilityText, cardName, playerIndex);
    }
    
    // Check for Clear Card Pool
    if (text.includes('clear') && text.includes('card pool')) {
        return handleClearCardPool(abilityText, cardName, playerIndex);
    }
    
    return false;
}

// ===== GAME STATE TRACKING =====
function initializeAdvancedTracking() {
    // Initialize rage counters for both players
    game.players.forEach(player => {
        if (!player.rageCounters) player.rageCounters = 0;
        if (!player.healthGainedThisTurn) player.healthGainedThisTurn = 0;
        if (!player.healthLostThisEnhanceStep) player.healthLostThisEnhanceStep = 0;
        if (!player.cardsPlayedThisTurn) player.cardsPlayedThisTurn = [];
        if (!player.stunned) player.stunned = 0;
    });
}

function resetTurnTracking() {
    game.players.forEach(player => {
        player.healthGainedThisTurn = 0;
        player.healthLostThisEnhanceStep = 0;
        player.cardsPlayedThisTurn = [];
        player.progressiveDifficultyExempt = false;
    });
}

function resetEnhanceStepTracking() {
    game.players.forEach(player => {
        player.healthLostThisEnhanceStep = 0;
    });
}
