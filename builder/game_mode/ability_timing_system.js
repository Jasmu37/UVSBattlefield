// UVS Ability Timing System - Complete Implementation
// Handles when and how every ability type should trigger

class AbilityTimingSystem {
    constructor(gameEngine, uiController) {
        this.gameEngine = gameEngine;
        this.uiController = uiController;
        this.abilitySystem = window.generalizedCardAbilitySystem;
        
        // Track all active abilities by timing
        this.activeAbilities = {
            static: [],           // Always active
            enhance: [],          // Trigger during enhance steps
            response: [],         // Trigger on specific events
            form: [],            // Trigger when played
            triggered: []        // One-time triggers
        };
        
        // Event trigger mapping
        this.triggerEvents = {
            // Card events
            'card_played': [],
            'card_discarded': [],
            'card_drawn': [],
            'card_milled': [],
            'card_destroyed': [],
            'card_committed': [],
            'card_readied': [],
            'card_flipped': [],
            'card_built': [],
            
            // Combat events
            'attack_played': [],
            'attack_enhanced': [],
            'attack_blocked': [],
            'attack_unblocked': [],
            'damage_dealt': [],
            'damage_taken': [],
            'attack_resolved': [],
            
            // Phase events
            'turn_start': [],
            'turn_end': [],
            'phase_start': [],
            'phase_end': [],
            'ready_step': [],
            'review_step': [],
            'draw_step': [],
            'enhance_step': [],
            'block_step': [],
            'damage_step': [],
            
            // Check events
            'control_check_made': [],
            'control_check_passed': [],
            'control_check_failed': [],
            'foundation_committed': []
        };
        
        console.log('🕰️ Ability Timing System initialized');
    }

    /**
     * Register a card's abilities in the timing system
     */
    registerCardAbilities(cardData, cardInstance, playerIndex, zone = 'cardpool') {
        console.log(`📝 Registering abilities for: ${cardData.name} in ${zone}`);
        
        if (!this.abilitySystem) {
            console.warn('⚠️ Ability system not available');
            return;
        }

        const parsedAbilities = this.abilitySystem.parseCardAbilities(cardData);
        if (!parsedAbilities || !parsedAbilities.abilities) {
            return;
        }

        // Process each ability
        Object.entries(parsedAbilities.abilities).forEach(([abilityKey, ability]) => {
            const abilityInstance = {
                id: `${cardInstance.id}_${abilityKey}`,
                cardData: cardData,
                cardInstance: cardInstance,
                ability: ability,
                playerIndex: playerIndex,
                zone: zone,
                active: true,
                usedThisTurn: false,
                usedThisGame: false
            };

            this.categorizeAbility(abilityInstance);
        });

        // Process keywords
        if (parsedAbilities.keywords && parsedAbilities.keywords.length > 0) {
            parsedAbilities.keywords.forEach(keyword => {
                const keywordInstance = {
                    id: `${cardInstance.id}_keyword_${keyword}`,
                    cardData: cardData,
                    cardInstance: cardInstance,
                    keyword: keyword,
                    playerIndex: playerIndex,
                    zone: zone,
                    active: true
                };

                this.registerKeywordTiming(keywordInstance);
            });
        }
    }

    /**
     * Categorize ability by its timing type
     */
    categorizeAbility(abilityInstance) {
        const ability = abilityInstance.ability;
        const abilityType = (ability.type || '').toLowerCase();
        
        switch (abilityType) {
            case 'form':
            case 'f':
                // Form abilities trigger immediately when played
                this.activeAbilities.form.push(abilityInstance);
                this.executeAbilityImmediately(abilityInstance);
                break;
                
            case 'enhance':
            case 'e':
                // Enhance abilities trigger during enhance steps
                this.activeAbilities.enhance.push(abilityInstance);
                break;
                
            case 'response':
            case 'r':
                // Response abilities trigger on specific events
                this.activeAbilities.response.push(abilityInstance);
                this.registerResponseTriggers(abilityInstance);
                break;
                
            case 'static':
            case 'continuous':
                // Static abilities are always active
                this.activeAbilities.static.push(abilityInstance);
                this.activateStaticAbility(abilityInstance);
                break;
                
            default:
                console.log(`🤔 Unknown ability type: ${abilityType}, treating as static`);
                this.activeAbilities.static.push(abilityInstance);
                break;
        }
    }

    /**
     * Register keyword timing
     */
    registerKeywordTiming(keywordInstance) {
        const keyword = keywordInstance.keyword.toLowerCase();
        
        // Keywords that trigger immediately when played
        const immediateKeywords = ['stun', 'multiple', 'unique', 'terrain', 'drive'];
        
        if (immediateKeywords.includes(keyword)) {
            this.executeKeywordImmediately(keywordInstance);
        } else {
            // Other keywords are situational
            this.registerKeywordForSituationalTrigger(keywordInstance);
        }
    }

    /**
     * Execute ability immediately
     */
    executeAbilityImmediately(abilityInstance) {
        console.log(`⚡ IMMEDIATE: Executing ${abilityInstance.ability.type} ability`);
        
        try {
            const result = this.abilitySystem.executeAbility(
                abilityInstance.cardData,
                abilityInstance.ability,
                this.gameEngine,
                abilityInstance.playerIndex
            );
            
            if (result && result.success) {
                console.log(`✅ Ability executed successfully`);
                abilityInstance.usedThisTurn = true;
            } else {
                console.log(`❌ Ability execution failed: ${result?.error}`);
            }
        } catch (error) {
            console.error('💥 Error executing ability:', error);
        }
    }

    /**
     * Execute keyword immediately
     */
    executeKeywordImmediately(keywordInstance) {
        console.log(`🔥 IMMEDIATE: Executing ${keywordInstance.keyword} keyword`);
        
        try {
            const keywordMethod = this.abilitySystem.keywordAbilities[keywordInstance.keyword];
            if (typeof keywordMethod === 'function') {
                keywordMethod(keywordInstance.cardData, this.gameEngine, keywordInstance.playerIndex);
                console.log(`✅ Keyword executed successfully`);
            } else {
                console.warn(`⚠️ Keyword handler not found: ${keywordInstance.keyword}`);
            }
        } catch (error) {
            console.error(`💥 Error executing keyword ${keywordInstance.keyword}:`, error);
        }
    }

    /**
     * Register response triggers based on ability text
     */
    registerResponseTriggers(abilityInstance) {
        const abilityText = (abilityInstance.ability.effect || '').toLowerCase();
        
        // Parse trigger conditions
        const triggers = this.parseResponseTriggers(abilityText);
        
        triggers.forEach(trigger => {
            if (this.triggerEvents[trigger]) {
                this.triggerEvents[trigger].push(abilityInstance);
                console.log(`📌 Registered response: ${trigger} → ${abilityInstance.cardData.name}`);
            }
        });
    }

    /**
     * Parse response triggers from ability text
     */
    parseResponseTriggers(abilityText) {
        const triggers = [];
        
        // Common response triggers
        if (abilityText.includes('after you play') || abilityText.includes('after playing')) {
            triggers.push('card_played');
        }
        if (abilityText.includes('after you discard') || abilityText.includes('after discarding')) {
            triggers.push('card_discarded');
        }
        if (abilityText.includes('after you draw') || abilityText.includes('after drawing')) {
            triggers.push('card_drawn');
        }
        if (abilityText.includes('after you mill') || abilityText.includes('after milling')) {
            triggers.push('card_milled');
        }
        if (abilityText.includes('after an attack') || abilityText.includes('after your attack')) {
            triggers.push('attack_played');
        }
        if (abilityText.includes('after you take damage') || abilityText.includes('after taking damage')) {
            triggers.push('damage_taken');
        }
        if (abilityText.includes('after you deal damage') || abilityText.includes('after dealing damage')) {
            triggers.push('damage_dealt');
        }
        if (abilityText.includes('after an attack is blocked') || abilityText.includes('after blocking')) {
            triggers.push('attack_blocked');
        }
        if (abilityText.includes('after an attack is not blocked') || abilityText.includes('attack is unblocked')) {
            triggers.push('attack_unblocked');
        }
        if (abilityText.includes('at the start of') || abilityText.includes('beginning of turn')) {
            triggers.push('turn_start');
        }
        if (abilityText.includes('at the end of') || abilityText.includes('end of turn')) {
            triggers.push('turn_end');
        }
        if (abilityText.includes('after you commit') || abilityText.includes('after committing')) {
            triggers.push('foundation_committed');
        }
        
        return triggers;
    }

    /**
     * Trigger event and execute all registered responses
     */
    triggerEvent(eventName, eventData = {}) {
        console.log(`🎯 TRIGGER EVENT: ${eventName}`);
        
        if (!this.triggerEvents[eventName]) {
            return;
        }

        const responses = this.triggerEvents[eventName];
        console.log(`📋 Found ${responses.length} response(s) for ${eventName}`);

        responses.forEach(responseInstance => {
            if (this.canTriggerResponse(responseInstance, eventData)) {
                console.log(`⚡ Triggering response: ${responseInstance.cardData.name}`);
                this.executeResponseAbility(responseInstance, eventData);
            }
        });
    }

    /**
     * Check if response can trigger
     */
    canTriggerResponse(responseInstance, eventData) {
        // Check if ability is still active
        if (!responseInstance.active) return false;
        
        // Check once per turn restrictions
        const abilityText = (responseInstance.ability.effect || '').toLowerCase();
        if (abilityText.includes('once per turn') && responseInstance.usedThisTurn) {
            return false;
        }
        
        // Check once per game restrictions
        if (abilityText.includes('once per game') && responseInstance.usedThisGame) {
            return false;
        }
        
        // Check player restrictions
        if (eventData.playerIndex !== undefined && 
            responseInstance.playerIndex !== eventData.playerIndex &&
            !abilityText.includes('rival') && !abilityText.includes('opponent')) {
            return false;
        }
        
        return true;
    }

    /**
     * Execute response ability
     */
    executeResponseAbility(responseInstance, eventData) {
        try {
            const result = this.abilitySystem.executeAbility(
                responseInstance.cardData,
                responseInstance.ability,
                this.gameEngine,
                responseInstance.playerIndex,
                eventData
            );
            
            if (result && result.success) {
                console.log(`✅ Response executed successfully`);
                responseInstance.usedThisTurn = true;
                
                // Check for once per game
                const abilityText = (responseInstance.ability.effect || '').toLowerCase();
                if (abilityText.includes('once per game')) {
                    responseInstance.usedThisGame = true;
                }
            }
        } catch (error) {
            console.error('💥 Error executing response:', error);
        }
    }

    /**
     * Get available enhance abilities for current attack sequence
     */
    getAvailableEnhanceAbilities(playerIndex) {
        return this.activeAbilities.enhance.filter(abilityInstance => {
            return abilityInstance.playerIndex === playerIndex && 
                   abilityInstance.active &&
                   this.canUseEnhanceAbility(abilityInstance);
        });
    }

    /**
     * Check if enhance ability can be used
     */
    canUseEnhanceAbility(abilityInstance) {
        const abilityText = (abilityInstance.ability.effect || '').toLowerCase();
        
        // Check once per turn restrictions
        if (abilityText.includes('once per turn') && abilityInstance.usedThisTurn) {
            return false;
        }
        
        // Check card zone restrictions
        if (abilityInstance.zone === 'hand' && abilityText.includes('[hand]')) {
            return true;
        }
        
        if (abilityInstance.zone === 'cardpool') {
            return true;
        }
        
        return true;
    }

    /**
     * Execute enhance ability during attack sequence
     */
    executeEnhanceAbility(abilityInstance) {
        console.log(`⚡ ENHANCE: Executing enhance ability from ${abilityInstance.cardData.name}`);
        
        try {
            const result = this.abilitySystem.executeAbility(
                abilityInstance.cardData,
                abilityInstance.ability,
                this.gameEngine,
                abilityInstance.playerIndex
            );
            
            if (result && result.success) {
                console.log(`✅ Enhance executed successfully`);
                abilityInstance.usedThisTurn = true;
                return true;
            }
        } catch (error) {
            console.error('💥 Error executing enhance:', error);
        }
        
        return false;
    }

    /**
     * Activate static ability (continuous effect)
     */
    activateStaticAbility(abilityInstance) {
        console.log(`🔄 STATIC: Activating continuous ability from ${abilityInstance.cardData.name}`);
        // Static abilities are handled by the game state continuously
        // They don't "execute" but modify game rules/values
    }

    /**
     * Reset turn-based restrictions
     */
    resetTurnRestrictions() {
        console.log('🔄 Resetting turn-based ability restrictions');
        
        Object.values(this.activeAbilities).forEach(abilityList => {
            abilityList.forEach(abilityInstance => {
                abilityInstance.usedThisTurn = false;
            });
        });
        
        Object.values(this.triggerEvents).forEach(responseList => {
            responseList.forEach(responseInstance => {
                responseInstance.usedThisTurn = false;
            });
        });
    }

    /**
     * Remove abilities when card leaves play
     */
    removeCardAbilities(cardInstance) {
        const cardId = cardInstance.id;
        console.log(`🗑️ Removing abilities for card: ${cardId}`);
        
        // Remove from all ability lists
        Object.keys(this.activeAbilities).forEach(listName => {
            this.activeAbilities[listName] = this.activeAbilities[listName].filter(
                abilityInstance => abilityInstance.cardInstance.id !== cardId
            );
        });
        
        // Remove from trigger events
        Object.keys(this.triggerEvents).forEach(eventName => {
            this.triggerEvents[eventName] = this.triggerEvents[eventName].filter(
                responseInstance => responseInstance.cardInstance.id !== cardId
            );
        });
    }

    /**
     * Register keyword for situational triggers
     */
    registerKeywordForSituationalTrigger(keywordInstance) {
        const keyword = keywordInstance.keyword.toLowerCase();
        
        switch (keyword) {
            case 'breaker':
            case 'reversal':
            case 'throw':
                // These trigger during combat
                this.triggerEvents['attack_played'].push(keywordInstance);
                break;
                
            case 'blitz':
            case 'flash':
            case 'ex':
                // These modify attack sequence timing
                this.triggerEvents['enhance_step'].push(keywordInstance);
                break;
                
            case 'deflect':
            case 'echo':
            case 'safe':
                // These trigger during block/damage steps
                this.triggerEvents['block_step'].push(keywordInstance);
                break;
                
            case 'frenzy':
                // Triggers based on blocked attacks
                this.triggerEvents['attack_blocked'].push(keywordInstance);
                break;
                
            case 'tenacious':
            case 'shift':
                // These are continuous/end-phase effects
                this.activeAbilities.static.push(keywordInstance);
                break;
        }
    }
}

// Export for use
if (typeof window !== 'undefined') {
    window.AbilityTimingSystem = AbilityTimingSystem;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AbilityTimingSystem };
}
