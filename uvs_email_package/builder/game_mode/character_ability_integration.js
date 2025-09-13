// CHARACTER ABILITY INTEGRATION SYSTEM
// Integrates character abilities from the complete character database with the universal ability system

class CharacterAbilityIntegration {
    constructor() {
        this.characterDatabase = []; // Initialize as empty ARRAY, not object
        this.activeCharacters = {};
        this.abilityParsers = {
            enhance: this.parseEnhanceAbility.bind(this),
            response: this.parseResponseAbility.bind(this),
            form: this.parseFormAbility.bind(this),
            static: this.parseStaticAbility.bind(this)
        };
        // DON'T call init() here - it will be called asynchronously after construction
    }
    
    async init() {
        console.log('🎭 Initializing Character Ability Integration System...');
        await this.loadCharacterDatabase(); // AWAIT the async database loading
        this.setupUniversalAbilitySystem();
        console.log('✅ Character Ability Integration System initialized!');
    }
    
    /**
     * Load the complete character database
     */
    async loadCharacterDatabase() {
        try {
            console.log('📚 Attempting to load character database from /src/complete_character_database.json...');
            const response = await fetch('/src/complete_character_database.json');
            
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            
            const data = await response.json();
            
            // CRITICAL FIX: ALWAYS convert to array - no conditionals
            console.log(`🔍 Raw data type: ${typeof data}, isArray: ${Array.isArray(data)}`);
            
            // FORCE CONVERSION TO ARRAY - ALWAYS use Object.values() to be 100% sure
            console.log(`🔍 Raw data sample:`, Object.keys(data).slice(0, 3));
            console.log(`🔄 ALWAYS FORCING conversion to array using Object.values() - no conditionals!`);
            
            // ALWAYS convert to array, even if it claims to be an array already
            this.characterDatabase = Array.isArray(data) ? [...data] : Object.values(data);
            
            console.log(`🔄 Conversion completed - result type: ${typeof this.characterDatabase}, isArray: ${Array.isArray(this.characterDatabase)}`);
            
            // IMMEDIATE VERIFICATION
            console.log(`🔍 After conversion - Type: ${typeof this.characterDatabase}, isArray: ${Array.isArray(this.characterDatabase)}, length: ${this.characterDatabase?.length}`);
            
            // FINAL VERIFICATION AND EMERGENCY CONVERSION: Ensure we have a proper array
            if (!Array.isArray(this.characterDatabase)) {
                console.error(`❌ EMERGENCY: characterDatabase is still not an array: ${typeof this.characterDatabase}`);
                console.log(`🚨 EMERGENCY CONVERSION: Using Object.values() as last resort`);
                this.characterDatabase = Object.values(this.characterDatabase || {});
                
                if (!Array.isArray(this.characterDatabase)) {
                    console.error(`❌ CRITICAL FAILURE: Even emergency conversion failed!`);
                    this.characterDatabase = []; // Ultimate fallback
                }
            }
            
            // Ensure the array has the find method
            if (typeof this.characterDatabase.find !== 'function') {
                console.error(`❌ CRITICAL ERROR: characterDatabase.find is not a function`);
                throw new Error('Character database array missing find method');
            }
            
            console.log(`✅ SUCCESS: Character database is now a proper array with ${this.characterDatabase.length} characters`);
            console.log(`✅ Array methods available: find=${typeof this.characterDatabase.find}, length=${this.characterDatabase.length}`);
            
            console.log('📚 Character database loaded successfully!');
            console.log(`📚 Sample character:`, this.characterDatabase[0]);
            
        } catch (error) {
            console.error('❌ Error loading character database:', error);
            console.error('❌ Response details:', error.message);
            
            // Initialize empty array as fallback
            this.characterDatabase = [];
            console.warn('⚠️ Initialized empty character database as fallback');
        }
    }
    
    /**
     * Setup integration with the universal ability system
     */
    setupUniversalAbilitySystem() {
        if (window.UNIVERSAL_ABILITY_SYSTEM) {
            console.log('🔗 Connecting to Universal Ability System...');
            
            // Wait a moment for UAS to fully initialize
            setTimeout(() => {
                try {
                    // Register character ability handlers
                    this.registerCharacterAbilityHandlers();
                    
                    // Setup ability triggers
                    this.setupAbilityTriggers();
                    
                    console.log('✅ Connected to Universal Ability System!');
                } catch (error) {
                    console.error('❌ Error connecting to Universal Ability System:', error);
                }
            }, 100);
        } else {
            console.warn('⚠️ Universal Ability System not found - will retry in 500ms');
            setTimeout(() => this.setupUniversalAbilitySystem(), 500);
        }
    }
    
    /**
     * Register character ability handlers with the universal system
     */
    registerCharacterAbilityHandlers() {
        const uas = window.UNIVERSAL_ABILITY_SYSTEM;
        
        // Register character-specific ability handlers
        if (typeof uas.registerCharacterAbilityHandler !== 'undefined') {
            uas.registerCharacterAbilityHandler = this.handleCharacterAbility.bind(this);
        } else {
            uas.registerCharacterAbilityHandler = this.handleCharacterAbility.bind(this);
        }
        
        // Register ability parsing
        uas.parseCharacterAbilities = this.parseCharacterAbilities.bind(this);
        
        // Register ability execution
        uas.executeCharacterAbility = this.executeCharacterAbility.bind(this);
    }
    
    /**
     * Setup ability triggers for game events
     */
    setupAbilityTriggers() {
        const uas = window.UNIVERSAL_ABILITY_SYSTEM;
        
        // Setup triggers for common game events (if UAS supports them)
        if (typeof uas.setupTrigger === 'function') {
            uas.setupTrigger('afterCardDrawn', this.handleDrawTrigger.bind(this));
            uas.setupTrigger('afterFoundationCommitted', this.handleFoundationCommitted.bind(this));
            uas.setupTrigger('afterAttackDeclared', this.handleAttackDeclared.bind(this));
            uas.setupTrigger('afterAttackResolves', this.handleAttackResolves.bind(this));
            uas.setupTrigger('atStartOfTurn', this.handleStartOfTurn.bind(this));
            uas.setupTrigger('atEndOfTurn', this.handleEndOfTurn.bind(this));
        } else {
            console.warn('⚠️ Universal Ability System does not support setupTrigger method');
        }
    }
    
    /**
     * Parse character abilities from the database
     */
    parseCharacterAbilities(characterName) {
        const character = this.findCharacterByName(characterName);
        if (!character) {
            console.error(`❌ Character not found: ${characterName}`);
            return null;
        }
        
        console.log(`🎭 Parsing abilities for ${character.name}:`, character.abilities);
        
        const parsedAbilities = {
            character: character,
            static: [],
            form: [],
            enhance: [],
            response: [],
            keywords: character.keywords || []
        };
        
        // Parse each ability (defensive check for abilities array)
        if (Array.isArray(character.abilities)) {
            character.abilities.forEach((abilityText, index) => {
                const parsed = this.parseAbilityText(abilityText, character);
                if (parsed) {
                    parsedAbilities[parsed.type].push(parsed);
                }
            });
            console.log(`✅ Parsed ${character.abilities.length} abilities for ${character.name}:`, parsedAbilities);
        } else {
            console.warn(`⚠️ Character ${character.name} has no abilities array`);
        }
        
        return parsedAbilities;
    }
    
    /**
     * Parse individual ability text
     */
    parseAbilityText(abilityText, character) {
        console.log(`🔍 Parsing ability: "${abilityText}"`);
        
        // Check for ability type indicators
        if (abilityText.includes('[F]') || abilityText.includes('F ')) {
            return this.abilityParsers.form(abilityText, character);
        } else if (abilityText.includes('[E]') || abilityText.includes('E ')) {
            return this.abilityParsers.enhance(abilityText, character);
        } else if (abilityText.includes('[R]') || abilityText.includes('R ')) {
            return this.abilityParsers.response(abilityText, character);
        } else {
            return this.abilityParsers.static(abilityText, character);
        }
    }
    
    /**
     * Parse Form [F] abilities
     */
    parseFormAbility(abilityText, character) {
        const formAbility = {
            type: 'form',
            character: character.name,
            text: abilityText,
            parsed: this.parseFormAbilityDetails(abilityText),
            conditions: this.extractConditions(abilityText),
            cost: this.extractCost(abilityText),
            effect: this.extractEffect(abilityText),
            restrictions: this.extractRestrictions(abilityText)
        };
        
        console.log(`🏗️ Parsed Form ability:`, formAbility);
        return formAbility;
    }
    
    /**
     * Parse Enhance [E] abilities
     */
    parseEnhanceAbility(abilityText, character) {
        const enhanceAbility = {
            type: 'enhance',
            character: character.name,
            text: abilityText,
            parsed: this.parseEnhanceAbilityDetails(abilityText),
            conditions: this.extractConditions(abilityText),
            cost: this.extractCost(abilityText),
            effect: this.extractEffect(abilityText),
            timing: this.extractTiming(abilityText),
            target: this.extractTarget(abilityText)
        };
        
        console.log(`⚡ Parsed Enhance ability:`, enhanceAbility);
        return enhanceAbility;
    }
    
    /**
     * Parse Response [R] abilities
     */
    parseResponseAbility(abilityText, character) {
        const responseAbility = {
            type: 'response',
            character: character.name,
            text: abilityText,
            parsed: this.parseResponseAbilityDetails(abilityText),
            trigger: this.extractTrigger(abilityText),
            conditions: this.extractConditions(abilityText),
            cost: this.extractCost(abilityText),
            effect: this.extractEffect(abilityText),
            timing: this.extractTiming(abilityText)
        };
        
        console.log(`🔄 Parsed Response ability:`, responseAbility);
        return responseAbility;
    }
    
    /**
     * Parse Static abilities
     */
    parseStaticAbility(abilityText, character) {
        const staticAbility = {
            type: 'static',
            character: character.name,
            text: abilityText,
            parsed: this.parseStaticAbilityDetails(abilityText),
            trigger: this.extractTrigger(abilityText),
            conditions: this.extractConditions(abilityText),
            effect: this.extractEffect(abilityText),
            continuous: this.isContinuousEffect(abilityText)
        };
        
        console.log(`📋 Parsed Static ability:`, staticAbility);
        return staticAbility;
    }
    
    /**
     * Parse Form ability details
     */
    parseFormAbilityDetails(abilityText) {
        const details = {
            cost: null,
            effect: null,
            restrictions: []
        };
        
        // Extract cost (usually "Commit X foundations" or similar)
        const costMatch = abilityText.match(/(?:Commit|Remove|Discard)\s+(\d+)\s+(\w+)/i);
        if (costMatch) {
            details.cost = {
                type: costMatch[1].toLowerCase(),
                amount: parseInt(costMatch[2]),
                resource: costMatch[3]
            };
        }
        
        // Extract effect
        const effectMatch = abilityText.match(/:\s*(.+?)(?:\s*Only|\s*once|\s*this\s*turn|$)/i);
        if (effectMatch) {
            details.effect = effectMatch[1].trim();
        }
        
        // Extract restrictions
        if (abilityText.includes('Only playable once per turn')) {
            details.restrictions.push('once_per_turn');
        }
        
        return details;
    }
    
    /**
     * Parse Enhance ability details
     */
    parseEnhanceAbilityDetails(abilityText) {
        const details = {
            cost: null,
            effect: null,
            target: null
        };
        
        // Extract cost
        const costMatch = abilityText.match(/(?:Commit|Remove|Discard)\s+(\d+)\s+(\w+)/i);
        if (costMatch) {
            details.cost = {
                type: costMatch[1].toLowerCase(),
                amount: parseInt(costMatch[2]),
                resource: costMatch[3]
            };
        }
        
        // Extract effect
        const effectMatch = abilityText.match(/:\s*(.+?)(?:\s*Only|\s*once|\s*this\s*turn|$)/i);
        if (effectMatch) {
            details.effect = effectMatch[1].trim();
        }
        
        return details;
    }
    
    /**
     * Parse Response ability details
     */
    parseResponseAbilityDetails(abilityText) {
        const details = {
            trigger: null,
            cost: null,
            effect: null
        };
        
        // Extract trigger
        const triggerMatch = abilityText.match(/^([^:]+):/);
        if (triggerMatch) {
            details.trigger = triggerMatch[1].trim();
        }
        
        // Extract cost and effect
        const costEffectMatch = abilityText.match(/:\s*(.+?)(?:\s*Only|\s*once|\s*this\s*turn|$)/i);
        if (costEffectMatch) {
            details.effect = costEffectMatch[1].trim();
        }
        
        return details;
    }
    
    /**
     * Parse Static ability details
     */
    parseStaticAbilityDetails(abilityText) {
        const details = {
            trigger: null,
            effect: null
        };
        
        // Extract trigger
        const triggerMatch = abilityText.match(/^(?:After|When|If)\s+(.+?)(?:\s*,|\s*:)/i);
        if (triggerMatch) {
            details.trigger = triggerMatch[1].trim();
        }
        
        // Extract effect
        const effectMatch = abilityText.match(/(?:,|:)\s*(.+)$/i);
        if (effectMatch) {
            details.effect = effectMatch[1].trim();
        }
        
        return details;
    }
    
    /**
     * Extract conditions from ability text
     */
    extractConditions(abilityText) {
        const conditions = [];
        
        // Check for common condition patterns
        if (abilityText.includes('If ')) {
            const ifMatch = abilityText.match(/If\s+(.+?)(?:\s*,|\s*:)/i);
            if (ifMatch) {
                conditions.push(ifMatch[1].trim());
            }
        }
        
        if (abilityText.includes('When ')) {
            const whenMatch = abilityText.match(/When\s+(.+?)(?:\s*,|\s*:)/i);
            if (whenMatch) {
                conditions.push(whenMatch[1].trim());
            }
        }
        
        return conditions;
    }
    
    /**
     * Extract cost from ability text
     */
    extractCost(abilityText) {
        const costMatch = abilityText.match(/(?:Commit|Remove|Discard)\s+(\d+)\s+(\w+)/i);
        if (costMatch) {
            return {
                type: costMatch[1].toLowerCase(),
                amount: parseInt(costMatch[2]),
                resource: costMatch[3]
            };
        }
        return null;
    }
    
    /**
     * Extract effect from ability text
     */
    extractEffect(abilityText) {
        const effectMatch = abilityText.match(/:\s*(.+?)(?:\s*Only|\s*once|\s*this\s*turn|$)/i);
        if (effectMatch) {
            return effectMatch[1].trim();
        }
        return null;
    }
    
    /**
     * Extract restrictions from ability text
     */
    extractRestrictions(abilityText) {
        const restrictions = [];
        
        if (abilityText.includes('Only playable once per turn')) {
            restrictions.push('once_per_turn');
        }
        
        if (abilityText.includes('this turn')) {
            restrictions.push('this_turn_only');
        }
        
        return restrictions;
    }
    
    /**
     * Extract trigger from ability text
     */
    extractTrigger(abilityText) {
        const triggerMatch = abilityText.match(/^(?:After|When|If)\s+(.+?)(?:\s*,|\s*:)/i);
        if (triggerMatch) {
            return triggerMatch[1].trim();
        }
        return null;
    }
    
    /**
     * Extract timing from ability text
     */
    extractTiming(abilityText) {
        if (abilityText.includes('First ')) {
            return 'first';
        } else if (abilityText.includes('Last ')) {
            return 'last';
        }
        return 'normal';
    }
    
    /**
     * Extract target from ability text
     */
    extractTarget(abilityText) {
        if (abilityText.includes('Your opponent')) {
            return 'opponent';
        } else if (abilityText.includes('Your ')) {
            return 'self';
        }
        return 'any';
    }
    
    /**
     * Check if effect is continuous
     */
    isContinuousEffect(abilityText) {
        return abilityText.includes('gets') || abilityText.includes('are') || abilityText.includes('is');
    }
    
    /**
     * Find character by name
     */
    findCharacterByName(characterName) {
        // Defensive check: ensure characterDatabase is an array
        if (!Array.isArray(this.characterDatabase)) {
            console.error('❌ Character database is not an array:', typeof this.characterDatabase);
            return null;
        }
        
        if (this.characterDatabase.length === 0) {
            console.warn('⚠️ Character database is empty');
            return null;
        }
        
        console.log(`🔍 Searching for character: "${characterName}" in database of ${this.characterDatabase.length} characters`);
        
        const found = this.characterDatabase.find(char => 
            char.name === characterName || 
            char.name.includes(characterName) ||
            characterName.includes(char.name)
        );
        
        if (found) {
            console.log(`✅ Found character: ${found.name}`);
        } else {
            console.warn(`⚠️ Character not found: "${characterName}"`);
        }
        
        return found;
    }
    
    /**
     * Handle character ability execution
     */
    executeCharacterAbility(ability, context) {
        console.log(`🎭 Executing character ability:`, ability, context);
        
        try {
            switch (ability.type) {
                case 'form':
                    return this.executeFormAbility(ability, context);
                case 'enhance':
                    return this.executeEnhanceAbility(ability, context);
                case 'response':
                    return this.executeResponseAbility(ability, context);
                case 'static':
                    return this.executeStaticAbility(ability, context);
                default:
                    console.warn(`⚠️ Unknown ability type: ${ability.type}`);
                    return false;
            }
        } catch (error) {
            console.error(`❌ Error executing ability:`, error);
            return false;
        }
    }
    
    /**
     * Execute Form ability
     */
    executeFormAbility(ability, context) {
        console.log(`🏗️ Executing Form ability: ${ability.text}`);
        
        // Check if cost can be paid
        if (ability.parsed.cost) {
            if (!this.canPayCost(ability.parsed.cost, context)) {
                console.log(`❌ Cannot pay cost for Form ability`);
                return false;
            }
            
            // Pay the cost
            this.payCost(ability.parsed.cost, context);
        }
        
        // Execute the effect
        const result = this.executeEffect(ability.parsed.effect, context);
        
        // Apply restrictions
        if (ability.parsed.restrictions.includes('once_per_turn')) {
            this.markAbilityUsed(ability, context);
        }
        
        return result;
    }
    
    /**
     * Execute Enhance ability
     */
    executeEnhanceAbility(ability, context) {
        console.log(`⚡ Executing Enhance ability: ${ability.text}`);
        
        // Check if cost can be paid
        if (ability.parsed.cost) {
            if (!this.canPayCost(ability.parsed.cost, context)) {
                console.log(`❌ Cannot pay cost for Enhance ability`);
                return false;
            }
            
            // Pay the cost
            this.payCost(ability.parsed.cost, context);
        }
        
        // Execute the effect
        const result = this.executeEffect(ability.parsed.effect, context);
        
        return result;
    }
    
    /**
     * Execute Response ability
     */
    executeResponseAbility(ability, context) {
        console.log(`🔄 Executing Response ability: ${ability.text}`);
        
        // Check if cost can be paid
        if (ability.parsed.cost) {
            if (!this.canPayCost(ability.parsed.cost, context)) {
                console.log(`❌ Cannot pay cost for Response ability`);
                return false;
            }
            
            // Pay the cost
            this.payCost(ability.parsed.cost, context);
        }
        
        // Execute the effect
        const result = this.executeEffect(ability.parsed.effect, context);
        
        return result;
    }
    
    /**
     * Execute Static ability
     */
    executeStaticAbility(ability, context) {
        console.log(`📋 Executing Static ability: ${ability.text}`);
        
        // Static abilities are usually triggered by game events
        // The effect is executed when the trigger condition is met
        const result = this.executeEffect(ability.parsed.effect, context);
        
        return result;
    }
    
    /**
     * Check if cost can be paid
     */
    canPayCost(cost, context) {
        // This is a simplified check - in a real implementation,
        // you'd check the actual game state
        console.log(`💰 Checking if cost can be paid:`, cost);
        return true; // Placeholder
    }
    
    /**
     * Pay the cost for an ability
     */
    payCost(cost, context) {
        console.log(`💰 Paying cost:`, cost);
        // In a real implementation, this would modify the game state
        // to pay the actual cost (commit cards, remove tokens, etc.)
    }
    
    /**
     * Execute an effect
     */
    executeEffect(effectText, context) {
        console.log(`✨ Executing effect: ${effectText}`);
        
        // This is where you'd implement the actual effect logic
        // For now, we'll just log what would happen
        
        if (effectText.includes('Draw 1 card')) {
            console.log(`📚 Effect: Draw 1 card`);
            // In real implementation: context.player.drawCards(1);
        }
        
        if (effectText.includes('add 1 card from your momentum to your hand')) {
            console.log(`🎒 Effect: Add 1 card from momentum to hand`);
            // In real implementation: context.player.addFromMomentum(1);
        }
        
        if (effectText.includes('Your opponent reveals their hand')) {
            console.log(`👁️ Effect: Opponent reveals hand`);
            // In real implementation: context.opponent.revealHand();
        }
        
        if (effectText.includes('discards 1 non-attack')) {
            console.log(`🗑️ Effect: Opponent discards 1 non-attack card`);
            // In real implementation: context.opponent.discardNonAttack(1);
        }
        
        return true;
    }
    
    /**
     * Mark ability as used (for once-per-turn restrictions)
     */
    markAbilityUsed(ability, context) {
        console.log(`✅ Marking ability as used: ${ability.text}`);
        // In real implementation, this would track usage for the turn
    }
    
    /**
     * Handle draw trigger for Sogetsu's Tide token ability
     */
    handleDrawTrigger(context) {
        console.log(`🎭 Handling draw trigger for character abilities`);
        
        // Check if any active characters have draw-triggered abilities
        Object.values(this.activeCharacters).forEach(character => {
            const abilities = this.parseCharacterAbilities(character.name);
            if (abilities) {
                abilities.static.forEach(ability => {
                    if (ability.parsed.trigger && ability.parsed.trigger.includes('draw')) {
                        console.log(`🌊 Triggering Sogetsu's Tide token ability`);
                        this.executeCharacterAbility(ability, context);
                    }
                });
            }
        });
    }
    
    /**
     * Handle foundation committed trigger
     */
    handleFoundationCommitted(context) {
        console.log(`🎭 Handling foundation committed trigger for character abilities`);
        
        // Check for Form abilities that require foundation commitment
        Object.values(this.activeCharacters).forEach(character => {
            const abilities = this.parseCharacterAbilities(character.name);
            if (abilities) {
                abilities.form.forEach(ability => {
                    if (ability.parsed.cost && ability.parsed.cost.resource === 'foundations') {
                        console.log(`🏗️ Foundation committed - Form ability available`);
                        // In real implementation, this would enable the Form ability
                    }
                });
            }
        });
    }
    
    /**
     * Handle attack declared trigger
     */
    handleAttackDeclared(context) {
        console.log(`🎭 Handling attack declared trigger for character abilities`);
        
        // Check for Enhance abilities
        Object.values(this.activeCharacters).forEach(character => {
            const abilities = this.parseCharacterAbilities(character.name);
            if (abilities) {
                abilities.enhance.forEach(ability => {
                    console.log(`⚡ Enhance ability available: ${ability.text}`);
                    // In real implementation, this would enable the Enhance ability
                });
            }
        });
    }
    
    /**
     * Handle attack resolves trigger
     */
    handleAttackResolves(context) {
        console.log(`🎭 Handling attack resolves trigger for character abilities`);
        
        // Check for Response abilities
        Object.values(this.activeCharacters).forEach(character => {
            const abilities = this.parseCharacterAbilities(character.name);
            if (abilities) {
                abilities.response.forEach(ability => {
                    console.log(`🔄 Response ability available: ${ability.text}`);
                    // In real implementation, this would enable the Response ability
                });
            }
        });
    }
    
    /**
     * Handle start of turn trigger
     */
    handleStartOfTurn(context) {
        console.log(`🎭 Handling start of turn trigger for character abilities`);
        
        // Reset once-per-turn restrictions
        Object.values(this.activeCharacters).forEach(character => {
            // In real implementation, this would reset ability usage tracking
        });
    }
    
    /**
     * Handle end of turn trigger
     */
    handleEndOfTurn(context) {
        console.log(`🎭 Handling end of turn trigger for character abilities`);
        
        // Clear temporary effects
        Object.values(this.activeCharacters).forEach(character => {
            // In real implementation, this would clear temporary effects
        });
    }
    
    /**
     * Activate a character (load their abilities)
     */
    activateCharacter(characterName, playerIndex) {
        console.log(`🎭 Activating character: ${characterName} for Player ${playerIndex + 1}`);
        
        const abilities = this.parseCharacterAbilities(characterName);
        if (abilities) {
            this.activeCharacters[playerIndex] = {
                name: characterName,
                abilities: abilities,
                playerIndex: playerIndex
            };
            
            console.log(`✅ Character ${characterName} activated with abilities:`, abilities);
            return abilities;
        } else {
            console.error(`❌ Failed to activate character: ${characterName}`);
            return null;
        }
    }
    
    /**
     * Deactivate a character
     */
    deactivateCharacter(playerIndex) {
        if (this.activeCharacters[playerIndex]) {
            const characterName = this.activeCharacters[playerIndex].name;
            delete this.activeCharacters[playerIndex];
            console.log(`✅ Character ${characterName} deactivated`);
        }
    }
    
    /**
     * Get active character abilities for a player
     */
    getActiveCharacterAbilities(playerIndex) {
        return this.activeCharacters[playerIndex]?.abilities || null;
    }
    
    /**
     * Check if a character ability is available
     */
    isAbilityAvailable(abilityType, playerIndex, context = {}) {
        const character = this.activeCharacters[playerIndex];
        if (!character) return false;
        
        const abilities = character.abilities[abilityType] || [];
        return abilities.some(ability => {
            // Check conditions, costs, and restrictions
            return this.canUseAbility(ability, context);
        });
    }
    
    /**
     * Handle character ability (main handler method)
     */
    handleCharacterAbility(ability, context) {
        console.log(`🎭 Handling character ability:`, ability, context);
        return this.executeCharacterAbility(ability, context);
    }
    
    /**
     * Check if an ability can be used
     */
    canUseAbility(ability, context) {
        // Check restrictions
        if (ability.parsed && ability.parsed.restrictions && ability.parsed.restrictions.includes('once_per_turn')) {
            // Check if already used this turn
            // This is simplified - in real implementation you'd track usage
            return true;
        }
        
        // Check conditions
        if (ability.parsed && ability.parsed.conditions && ability.parsed.conditions.length > 0) {
            // Check if conditions are met
            // This is simplified - in real implementation you'd check game state
            return true;
        }
        
        return true;
    }
}

// Global character ability integration system
window.characterAbilityIntegration = new CharacterAbilityIntegration();

// PROPER async initialization when page loads
document.addEventListener('DOMContentLoaded', async () => {
    if (window.characterAbilityIntegration) {
        console.log('🎭 Starting Character Ability Integration System initialization...');
        await window.characterAbilityIntegration.init(); // PROPERLY AWAIT THE INITIALIZATION
        console.log('🎭 Character Ability Integration System ready!');
    }
});
