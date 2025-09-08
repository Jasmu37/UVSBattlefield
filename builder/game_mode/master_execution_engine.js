/**
 * Master Execution Engine for UVS Card Abilities
 * 
 * This system takes structured ability objects from the parser and executes
 * their effects by calling atomic game action functions.
 */

class MasterExecutionEngine {
    constructor(gameEngine) {
        this.gameEngine = gameEngine;
        this.atomicActions = new AtomicGameActions(gameEngine);
        this.executionLog = [];
        
        console.log('🚀 Master Execution Engine initialized');
    }

    /**
     * Main execution function - takes a parsed ability and executes it
     * @param {Object} parsedAbility - Structured ability object from parser
     * @param {Object} context - Game context (player, card, phase, etc.)
     * @returns {Object} Execution result
     */
    executeAbility(parsedAbility, context = {}) {
        console.log('⚡ MASTER EXECUTOR: Processing ability', parsedAbility);
        
        const executionResult = {
            success: false,
            effects: [],
            errors: [],
            context: context
        };

        try {
            // Validate ability structure
            if (!this.validateAbility(parsedAbility)) {
                throw new Error('Invalid ability structure');
            }

            // Check if ability can be executed in current context
            if (!this.canExecuteInContext(parsedAbility, context)) {
                throw new Error(`Cannot execute ${parsedAbility.type} ability in current context`);
            }

            // Pay costs first (if any)
            if (parsedAbility.cost && !this.payCosts(parsedAbility.cost, context)) {
                throw new Error('Cannot pay ability costs');
            }

            // Check trigger conditions
            if (parsedAbility.trigger && !this.checkTrigger(parsedAbility.trigger, context)) {
                throw new Error('Trigger conditions not met');
            }

            // Check additional conditions
            if (parsedAbility.condition && !this.checkCondition(parsedAbility.condition, context)) {
                throw new Error('Ability conditions not met');
            }

            // Execute the main effect
            const effectResults = this.executeEffect(parsedAbility.effect, context);
            executionResult.effects = effectResults;
            executionResult.success = true;

            // Log successful execution
            this.logExecution(parsedAbility, context, executionResult);

        } catch (error) {
            console.error('❌ EXECUTION ERROR:', error.message);
            executionResult.errors.push(error.message);
        }

        return executionResult;
    }

    /**
     * Validate that the parsed ability has required structure
     */
    validateAbility(ability) {
        if (!ability || typeof ability !== 'object') return false;
        if (!ability.type) return false;
        if (!ability.effect) return false;
        return true;
    }

    /**
     * Check if ability can be executed in current game context
     */
    canExecuteInContext(ability, context) {
        const currentPhase = context.phase || this.gameEngine.gameState.phase;
        const abilityType = ability.type.toLowerCase();

        // Define when each ability type can be executed
        const phaseRestrictions = {
            'form': ['start', 'combat', 'end'],
            'enhance': ['enhance', 'combat'],
            'response': ['start', 'combat', 'enhance', 'block', 'end'],
            'static': ['start', 'combat', 'enhance', 'block', 'end']
        };

        const allowedPhases = phaseRestrictions[abilityType] || ['combat'];
        return allowedPhases.includes(currentPhase);
    }

    /**
     * Pay ability costs
     */
    payCosts(costs, context) {
        console.log('💰 Paying costs:', costs);
        
        if (!Array.isArray(costs)) costs = [costs];
        
        for (const cost of costs) {
            if (!this.paySingleCost(cost, context)) {
                return false;
            }
        }
        
        return true;
    }

    /**
     * Pay a single cost
     */
    paySingleCost(cost, context) {
        const playerIndex = context.playerIndex || this.gameEngine.gameState.activePlayer;
        
        switch (cost.type) {
            case 'commit_foundation':
                return this.atomicActions.commitFoundations(playerIndex, cost.amount);
            
            case 'discard_momentum':
                return this.atomicActions.discardMomentum(playerIndex, cost.amount);
            
            case 'discard_card':
                return this.atomicActions.discardFromHand(playerIndex, cost.amount);
            
            case 'pay_vitality':
                return this.atomicActions.loseVitality(playerIndex, cost.amount);
            
            case 'remove_foundation':
                return this.atomicActions.removeFoundation(playerIndex, cost.amount);
            
            default:
                console.warn('⚠️ Unknown cost type:', cost.type);
                return true; // Default to allowing unknown costs
        }
    }

    /**
     * Check trigger conditions
     */
    checkTrigger(trigger, context) {
        // For now, assume triggers are met if we're executing
        // In full implementation, this would check game events
        console.log('🎯 Checking trigger:', trigger);
        return true;
    }

    /**
     * Check additional conditions
     */
    checkCondition(condition, context) {
        console.log('🔍 Checking condition:', condition);
        
        switch (condition.type) {
            case 'attack_deals_damage':
                return context.attackDealtDamage === true;
            
            case 'player_vitality_less_than':
                const player = this.gameEngine.players[context.playerIndex];
                return player.vitality < condition.value;
            
            case 'card_in_zone':
                return this.atomicActions.checkCardInZone(condition.zone, condition.cardType);
            
            default:
                return true; // Default to allowing unknown conditions
        }
    }

    /**
     * Execute the main effect of the ability
     */
    executeEffect(effect, context) {
        console.log('✨ Executing effect:', effect);
        
        const results = [];
        
        if (!Array.isArray(effect)) effect = [effect];
        
        for (const singleEffect of effect) {
            const result = this.executeSingleEffect(singleEffect, context);
            results.push(result);
        }
        
        return results;
    }

    /**
     * Execute a single atomic effect
     */
    executeSingleEffect(effect, context) {
        const playerIndex = context.playerIndex || this.gameEngine.gameState.activePlayer;
        
        console.log(`🔥 ATOMIC EFFECT: ${effect.type}`, effect);
        
        switch (effect.type) {
            // Card manipulation
            case 'draw_cards':
                return this.atomicActions.drawCards(playerIndex, effect.amount);
            
            case 'discard_cards':
                return this.atomicActions.discardFromHand(playerIndex, effect.amount);
            
            case 'search_deck':
                return this.atomicActions.searchDeck(playerIndex, effect.criteria);
            
            // Attack modifications
            case 'modify_attack_speed':
                return this.atomicActions.modifyAttackSpeed(effect.amount);
            
            case 'modify_attack_damage':
                return this.atomicActions.modifyAttackDamage(effect.amount);
            
            case 'modify_attack_difficulty':
                return this.atomicActions.modifyAttackDifficulty(effect.amount);
            
            // Vitality changes
            case 'gain_vitality':
                return this.atomicActions.gainVitality(playerIndex, effect.amount);
            
            case 'lose_vitality':
                return this.atomicActions.loseVitality(playerIndex, effect.amount);
            
            // Foundation/Control
            case 'commit_foundations':
                return this.atomicActions.commitFoundations(playerIndex, effect.amount);
            
            case 'ready_foundations':
                return this.atomicActions.readyFoundations(playerIndex, effect.amount);
            
            // Zone manipulation
            case 'move_card':
                return this.atomicActions.moveCard(effect.cardId, effect.fromZone, effect.toZone, playerIndex);
            
            case 'destroy_card':
                return this.atomicActions.destroyCard(effect.cardId, effect.zone, playerIndex);
            
            // Game state changes
            case 'end_turn':
                return this.atomicActions.endTurn();
            
            case 'skip_phase':
                return this.atomicActions.skipPhase(effect.phase);
            
            // Momentum manipulation
            case 'gain_momentum':
                return this.atomicActions.gainMomentum(playerIndex, effect.cardId);
            
            case 'discard_momentum':
                return this.atomicActions.discardMomentum(playerIndex, effect.amount);
            
            // Keywords and special effects
            case 'stun_foundations':
                return this.atomicActions.stunFoundations(1 - playerIndex, effect.amount); // Target opponent
            
            case 'multiple_attack':
                return this.atomicActions.addToAttackStack(context.cardId);
            
            case 'unique_violation':
                return this.atomicActions.handleUniqueViolation(effect.cardName, playerIndex);
            
            default:
                console.warn('⚠️ Unknown effect type:', effect.type);
                return { success: false, message: `Unknown effect: ${effect.type}` };
        }
    }

    /**
     * Log execution for debugging and analysis
     */
    logExecution(ability, context, result) {
        const logEntry = {
            timestamp: Date.now(),
            ability: ability,
            context: context,
            result: result
        };
        
        this.executionLog.push(logEntry);
        
        console.log('📝 EXECUTION LOG:', logEntry);
    }

    /**
     * Get execution history
     */
    getExecutionHistory() {
        return this.executionLog;
    }

    /**
     * Clear execution history
     */
    clearExecutionHistory() {
        this.executionLog = [];
    }
}

/**
 * Atomic Game Actions Library
 * 
 * This class contains all the individual game actions that can be performed.
 * Each function represents a single, atomic change to the game state.
 */
class AtomicGameActions {
    constructor(gameEngine) {
        this.gameEngine = gameEngine;
    }

    // === CARD MANIPULATION ===
    
    drawCards(playerIndex, amount) {
        console.log(`📚 ATOMIC: Player ${playerIndex + 1} draws ${amount} cards`);
        
        // Use the real game engine's drawCards function
        if (this.gameEngine.drawCards) {
            const result = this.gameEngine.drawCards(playerIndex, amount);
            return { 
                success: result !== false, 
                amount: amount, 
                message: `Drew ${amount} cards using real game engine` 
            };
        } else {
            // Fallback to manual implementation
            const player = this.gameEngine.players[playerIndex];
            let drawn = 0;
            
            for (let i = 0; i < amount; i++) {
                if (player.deck.cards && player.deck.cards.length > 0) {
                    const card = player.deck.cards.shift();
                    player.hand.cards.push(card);
                    drawn++;
                } else {
                    console.log('⚠️ Cannot draw - deck is empty');
                    break;
                }
            }
            
            return { success: true, amount: drawn, message: `Drew ${drawn} cards` };
        }
    }

    discardFromHand(playerIndex, amount) {
        console.log(`🗑️ Player ${playerIndex + 1} discards ${amount} cards from hand`);
        
        const player = this.gameEngine.players[playerIndex];
        let discarded = 0;
        
        for (let i = 0; i < amount && player.hand.cards.length > 0; i++) {
            const card = player.hand.cards.pop(); // Remove last card
            player.discard.cards.push(card);
            discarded++;
        }
        
        return { success: true, amount: discarded, message: `Discarded ${discarded} cards` };
    }

    searchDeck(playerIndex, criteria) {
        console.log(`🔍 Player ${playerIndex + 1} searches deck for:`, criteria);
        
        // Simplified search - in full implementation would use criteria
        const player = this.gameEngine.players[playerIndex];
        if (player.deck.cards.length > 0) {
            const card = player.deck.cards.shift();
            player.hand.cards.push(card);
            return { success: true, found: 1, message: 'Found and drew 1 card' };
        }
        
        return { success: false, found: 0, message: 'No cards found' };
    }

    // === ATTACK MODIFICATIONS ===
    
    modifyAttackSpeed(amount) {
        console.log(`⚡ Current attack gets ${amount > 0 ? '+' : ''}${amount} speed`);
        
        if (this.gameEngine.gameState.currentAttack) {
            this.gameEngine.gameState.currentAttack.speed += amount;
            return { success: true, newSpeed: this.gameEngine.gameState.currentAttack.speed };
        }
        
        return { success: false, message: 'No current attack to modify' };
    }

    modifyAttackDamage(amount) {
        console.log(`💥 Current attack gets ${amount > 0 ? '+' : ''}${amount} damage`);
        
        if (this.gameEngine.gameState.currentAttack) {
            this.gameEngine.gameState.currentAttack.damage += amount;
            return { success: true, newDamage: this.gameEngine.gameState.currentAttack.damage };
        }
        
        return { success: false, message: 'No current attack to modify' };
    }

    modifyAttackDifficulty(amount) {
        console.log(`🎯 Current attack gets ${amount > 0 ? '+' : ''}${amount} difficulty`);
        
        if (this.gameEngine.gameState.currentAttack) {
            this.gameEngine.gameState.currentAttack.difficulty += amount;
            return { success: true, newDifficulty: this.gameEngine.gameState.currentAttack.difficulty };
        }
        
        return { success: false, message: 'No current attack to modify' };
    }

    // === VITALITY CHANGES ===
    
    gainVitality(playerIndex, amount) {
        console.log(`❤️ ATOMIC: Player ${playerIndex + 1} gains ${amount} vitality`);
        
        const player = this.gameEngine.players[playerIndex];
        
        // Handle both vitality and health properties (game engine inconsistency)
        if (player.vitality !== undefined) {
            player.vitality += amount;
            return { success: true, newVitality: player.vitality };
        } else if (player.health !== undefined) {
            player.health += amount;
            return { success: true, newVitality: player.health };
        }
        
        return { success: false, message: 'No vitality/health property found' };
    }

    loseVitality(playerIndex, amount) {
        console.log(`💔 ATOMIC: Player ${playerIndex + 1} loses ${amount} vitality`);
        
        const player = this.gameEngine.players[playerIndex];
        let newVitality;
        
        // Handle both vitality and health properties (game engine inconsistency)
        if (player.vitality !== undefined) {
            player.vitality = Math.max(0, player.vitality - amount);
            newVitality = player.vitality;
        } else if (player.health !== undefined) {
            player.health = Math.max(0, player.health - amount);
            newVitality = player.health;
        } else {
            return { success: false, message: 'No vitality/health property found' };
        }
        
        // Check for game end
        if (newVitality <= 0) {
            console.log('💀 Player defeated!');
            if (this.gameEngine.endGame) {
                this.gameEngine.endGame(1 - playerIndex); // Other player wins
            }
        }
        
        return { success: true, newVitality: newVitality };
    }

    // === FOUNDATION/CONTROL ===
    
    commitFoundations(playerIndex, amount) {
        console.log(`🏗️ Player ${playerIndex + 1} commits ${amount} foundations`);
        
        const player = this.gameEngine.players[playerIndex];
        let committed = 0;
        
        // Find uncommitted foundations
        for (const card of player.foundations.cards) {
            if (!card.committed && committed < amount) {
                card.committed = true;
                committed++;
            }
        }
        
        return { success: true, amount: committed };
    }

    readyFoundations(playerIndex, amount) {
        console.log(`🔄 Player ${playerIndex + 1} readies ${amount} foundations`);
        
        const player = this.gameEngine.players[playerIndex];
        let readied = 0;
        
        // Find committed foundations
        for (const card of player.foundations.cards) {
            if (card.committed && readied < amount) {
                card.committed = false;
                readied++;
            }
        }
        
        return { success: true, amount: readied };
    }

    stunFoundations(playerIndex, amount) {
        console.log(`😵 Player ${playerIndex + 1} gets ${amount} foundations stunned`);
        
        const player = this.gameEngine.players[playerIndex];
        let stunned = 0;
        
        // Find ready foundations to stun
        for (const card of player.foundations.cards) {
            if (!card.committed && stunned < amount) {
                card.committed = true;
                card.stunned = true; // Mark as stunned
                stunned++;
            }
        }
        
        return { success: true, amount: stunned };
    }

    // === MOMENTUM ===
    
    gainMomentum(playerIndex, cardId) {
        console.log(`📈 Player ${playerIndex + 1} gains momentum`);
        
        const player = this.gameEngine.players[playerIndex];
        // In full implementation, would move specific card to momentum
        return { success: true, message: 'Momentum gained' };
    }

    discardMomentum(playerIndex, amount) {
        console.log(`📉 Player ${playerIndex + 1} discards ${amount} momentum`);
        
        const player = this.gameEngine.players[playerIndex];
        let discarded = 0;
        
        while (discarded < amount && player.momentum.cards.length > 0) {
            const card = player.momentum.cards.pop();
            player.discard.cards.push(card);
            discarded++;
        }
        
        return { success: true, amount: discarded };
    }

    // === ZONE MANIPULATION ===
    
    moveCard(cardId, fromZone, toZone, playerIndex) {
        console.log(`🔄 ATOMIC: Moving card ${cardId} from ${fromZone} to ${toZone}`);
        
        // Use the real game engine's moveCardToZone function
        if (this.gameEngine.moveCardToZone) {
            // Find the card in the from zone
            const player = this.gameEngine.players[playerIndex];
            const card = this.findCardInZone(cardId, fromZone, player);
            
            if (card) {
                // Remove from source zone
                this.removeCardFromZone(card, fromZone, player);
                // Move to target zone using real game engine
                this.gameEngine.moveCardToZone(card, toZone, playerIndex);
                return { success: true, message: `Card moved from ${fromZone} to ${toZone}` };
            } else {
                return { success: false, message: `Card ${cardId} not found in ${fromZone}` };
            }
        } else {
            return { success: false, message: 'moveCardToZone function not available' };
        }
    }
    
    findCardInZone(cardId, zone, player) {
        const zoneData = player[zone];
        if (zoneData && zoneData.cards) {
            return zoneData.cards.find(card => card.id === cardId);
        }
        return null;
    }
    
    removeCardFromZone(card, zone, player) {
        const zoneData = player[zone];
        if (zoneData && zoneData.cards) {
            const index = zoneData.cards.indexOf(card);
            if (index !== -1) {
                zoneData.cards.splice(index, 1);
            }
        }
    }

    destroyCard(cardId, zone, playerIndex) {
        console.log(`💥 Destroying card ${cardId} in ${zone}`);
        
        // In full implementation, would remove card from zone
        return { success: true, message: 'Card destroyed' };
    }

    // === GAME STATE ===
    
    endTurn() {
        console.log('🏁 Ending current turn');
        
        if (this.gameEngine.endTurn) {
            this.gameEngine.endTurn();
            return { success: true };
        }
        
        return { success: false, message: 'Cannot end turn' };
    }

    skipPhase(phase) {
        console.log(`⏭️ Skipping ${phase} phase`);
        
        // In full implementation, would skip to next phase
        return { success: true, message: `Skipped ${phase} phase` };
    }

    // === SPECIAL EFFECTS ===
    
    addToAttackStack(cardId) {
        console.log(`📚 Adding attack ${cardId} to attack stack`);
        
        if (!this.gameEngine.gameState.attackStack) {
            this.gameEngine.gameState.attackStack = [];
        }
        
        this.gameEngine.gameState.attackStack.push(cardId);
        return { success: true, stackSize: this.gameEngine.gameState.attackStack.length };
    }

    handleUniqueViolation(cardName, playerIndex) {
        console.log(`⚠️ Handling unique violation for ${cardName}`);
        
        // In full implementation, would find and sacrifice duplicate cards
        return { success: true, message: 'Unique violation resolved' };
    }

    checkCardInZone(zone, cardType) {
        console.log(`🔍 Checking for ${cardType} cards in ${zone}`);
        
        // In full implementation, would actually check the zone
        return true; // Simplified
    }
}

// Export for Node.js compatibility
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MasterExecutionEngine, AtomicGameActions };
}
