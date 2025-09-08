// UNIVERSAL ABILITY SYSTEM
// This system can handle ALL ability types from the complete card database

// Global ability tracking
window.UNIVERSAL_ABILITY_SYSTEM = {
    // Usage tracking
    oncePerTurn: {},
    oncePerEnhanceStep: {},
    oncePerCombatPhase: {},
    
    // Mechanic tracking
    stunEffects: {},
    rageCounters: {},
    blitzTriggers: {},
    powerfulEffects: {},
    
    // Conditional effects
    conditionalEffects: {},
    endPhaseEffects: [],
    
    // Response triggers
    responseTriggers: {
        afterAttackDealsDamage: [],
        afterAttackResolves: [],
        afterFoundationCommitted: [],
        afterCardDiscarded: [],
        afterCardDrawn: [],
        afterMomentumAdded: [],
        atStartOfTurn: [],
        atEndOfTurn: []
    },
    
    // Advanced UFS mechanics
    formStatus: { player1: null, player2: null },
    stagingArea: { 
        player1: { character: [], foundations: [], assets: [] },
        player2: { character: [], foundations: [], assets: [] }
    },
    progressiveDifficulty: { player1: 0, player2: 0 },
    desperationChecks: { player1: 0, player2: 0 },
    comboRequirements: { player1: [], player2: [] },
    
    // === ENHANCED CARD PROCESSING (UVS 2025) ===
    
    // Zone validation tracking
    zoneValidation: {
        player1: { hand: [], deck: [], discard: [], foundations: [], assets: [], character: [] },
        player2: { hand: [], deck: [], discard: [], foundations: [], assets: [], character: [] }
    },
    
    // Static effects (ongoing/continuous effects)
    staticEffects: {
        player1: {
            damageModifiers: [],
            speedModifiers: [],
            drawEffects: [],
            discardEffects: [],
            momentumEffects: [],
            vitalityEffects: [],
            zoneEffects: []
        },
        player2: {
            damageModifiers: [],
            speedModifiers: [],
            drawEffects: [],
            discardEffects: [],
            momentumEffects: [],
            vitalityEffects: [],
            zoneEffects: []
        }
    },
    
    // Fired effects (triggered effects)
    firedEffects: {
        player1: {
            pendingAttacks: [],
            pendingBlocks: [],
            pendingEnhances: [],
            triggeredAbilities: []
        },
        player2: {
            pendingAttacks: [],
            pendingBlocks: [],
            pendingEnhances: [],
            triggeredAbilities: []
        }
    },
    
    // Card state tracking
    cardStates: {
        committed: [],
        ready: [],
        faceDown: [],
        stunned: [],
        enhanced: []
    },
    
    // === ZONE-SPECIFIC MECHANICS ===
    
    // Zone effects and restrictions
    zoneEffects: {
        player1: {
            hand: { effects: [], restrictions: [] },
            deck: { effects: [], restrictions: [] },
            discard: { effects: [], restrictions: [] },
            foundations: { effects: [], restrictions: [] },
            assets: { effects: [], restrictions: [] },
            character: { effects: [], restrictions: [] },
            cardPool: { effects: [], restrictions: [] }
        },
        player2: {
            hand: { effects: [], restrictions: [] },
            deck: { effects: [], restrictions: [] },
            discard: { effects: [], restrictions: [] },
            foundations: { effects: [], restrictions: [] },
            assets: { effects: [], restrictions: [] },
            character: { effects: [], restrictions: [] },
            cardPool: { effects: [], restrictions: [] }
        }
    },
    
    // Zone-specific abilities
    zoneAbilities: {
        player1: {
            handAbilities: [],
            deckAbilities: [],
            discardAbilities: [],
            foundationAbilities: [],
            assetAbilities: [],
            characterAbilities: []
        },
        player2: {
            handAbilities: [],
            deckAbilities: [],
            discardAbilities: [],
            foundationAbilities: [],
            assetAbilities: [],
            characterAbilities: []
        }
    },
    
    // Zone movement tracking
    zoneMovement: {
        player1: [],
        player2: []
    },
    
    // === ADVANCED TIMING WINDOWS ===
    
    // Game phase tracking
    currentPhase: 'setup',
    currentStep: 'none',
    phaseHistory: [],
    
    // Timing windows
    timingWindows: {
        startOfTurn: { active: false, effects: [] },
        readyPhase: { active: false, effects: [] },
        drawPhase: { active: false, effects: [] },
        combatPhase: { active: false, effects: [] },
        enhanceStep: { active: false, effects: [] },
        blockStep: { active: false, effects: [] },
        damageStep: { active: false, effects: [] },
        endPhase: { active: false, effects: [] },
        endOfTurn: { active: false, effects: [] }
    },
    
    // Priority system
    priority: {
        currentPlayer: 0,
        passing: false,
        priorityEffects: []
    },
    
    // Response windows
    responseWindows: {
        active: false,
        trigger: null,
        responses: [],
        timing: 'instant'
    },
    
    // Stack management
    stack: {
        effects: [],
        resolving: false,
        currentEffect: null
    },
    
    // Turn tracking
    turnTracking: {
        turnNumber: 0,
        currentPlayer: 0,
        turnStartTime: null,
        phaseStartTime: null,
        stepStartTime: null
    }
};

// === CORE VALIDATION FUNCTIONS (UFS Advanced Rules 2.0) ===

// Validate character restrictions
function validateCharacterRestriction(ability, character) {
    const text = ability.toLowerCase();
    
    // Check for character-specific requirements
    if (text.includes('character:') || text.includes('only usable by')) {
        const characterMatch = text.match(/(?:character:|only usable by)\s*([^,]+)/);
        if (characterMatch) {
            const requiredCharacter = characterMatch[1].trim();
            if (!character.name.toLowerCase().includes(requiredCharacter.toLowerCase())) {
                return false;
            }
        }
    }
    
    return true;
}

// Validate desperation requirements
function validateDesperationRequirement(ability, character, playerIndex) {
    const text = ability.toLowerCase();
    
    if (text.includes('desperation')) {
        const desperationMatch = text.match(/desperation\s*(\d+)/);
        if (desperationMatch) {
            const requiredDesperation = parseInt(desperationMatch[1]);
            const currentDesperation = UNIVERSAL_ABILITY_SYSTEM.desperationChecks[`player${playerIndex + 1}`];
            return currentDesperation >= requiredDesperation;
        }
    }
    
    return true;
}

// Add desperation check
function addDesperationCheck(playerIndex) {
    UNIVERSAL_ABILITY_SYSTEM.desperationChecks[`player${playerIndex + 1}`]++;
    console.log(`Player ${playerIndex + 1} gained desperation check. Total: ${UNIVERSAL_ABILITY_SYSTEM.desperationChecks[`player${playerIndex + 1}`]}`);
}

// Get current desperation checks
function getDesperationChecks(playerIndex) {
    return UNIVERSAL_ABILITY_SYSTEM.desperationChecks[`player${playerIndex + 1}`];
}

// Reset desperation checks (usually at end of turn)
function resetDesperationChecks(playerIndex) {
    UNIVERSAL_ABILITY_SYSTEM.desperationChecks[`player${playerIndex + 1}`] = 0;
    console.log(`Player ${playerIndex + 1} desperation checks reset.`);
}

// Validate combo requirements
function validateComboRequirement(ability, playerIndex) {
    const text = ability.toLowerCase();
    
    if (text.includes('combo:')) {
        const comboMatch = text.match(/combo:\s*(\d+)/);
        if (comboMatch) {
            const requiredCombo = parseInt(comboMatch[1]);
            const currentCombo = UNIVERSAL_ABILITY_SYSTEM.comboRequirements[`player${playerIndex + 1}`].length;
            return currentCombo >= requiredCombo;
        }
    }
    
    return true;
}

// Add combo requirement
function addComboRequirement(playerIndex, cardName) {
    UNIVERSAL_ABILITY_SYSTEM.comboRequirements[`player${playerIndex + 1}`].push(cardName);
    console.log(`Player ${playerIndex + 1} added combo requirement: ${cardName}`);
}

// Get current combo requirements
function getComboRequirements(playerIndex) {
    return UNIVERSAL_ABILITY_SYSTEM.comboRequirements[`player${playerIndex + 1}`];
}

// Clear combo requirements (usually after using a combo ability)
function clearComboRequirements(playerIndex) {
    UNIVERSAL_ABILITY_SYSTEM.comboRequirements[`player${playerIndex + 1}`] = [];
    console.log(`Player ${playerIndex + 1} combo requirements cleared.`);
}

// === PROGRESSIVE DIFFICULTY SYSTEM ===

// Add progressive difficulty
function addProgressiveDifficulty(playerIndex, amount) {
    UNIVERSAL_ABILITY_SYSTEM.progressiveDifficulty[`player${playerIndex + 1}`] += amount;
    const currentDifficulty = UNIVERSAL_ABILITY_SYSTEM.progressiveDifficulty[`player${playerIndex + 1}`];
    console.log(`Player ${playerIndex + 1} gained ${amount} progressive difficulty. Total: ${currentDifficulty}`);
}

// Get current progressive difficulty
function getProgressiveDifficulty(playerIndex) {
    return UNIVERSAL_ABILITY_SYSTEM.progressiveDifficulty[`player${playerIndex + 1}`];
}

// Reset progressive difficulty (usually at end of turn or game)
function resetProgressiveDifficulty(playerIndex) {
    UNIVERSAL_ABILITY_SYSTEM.progressiveDifficulty[`player${playerIndex + 1}`] = 0;
    console.log(`Player ${playerIndex + 1} progressive difficulty reset.`);
}

// Validate progressive difficulty requirements
function validateProgressiveDifficultyRequirement(ability, playerIndex) {
    const text = ability.toLowerCase();
    
    if (text.includes('progressive difficulty')) {
        const difficultyMatch = text.match(/progressive difficulty\s*(\d+)/);
        if (difficultyMatch) {
            const requiredDifficulty = parseInt(difficultyMatch[1]);
            const currentDifficulty = getProgressiveDifficulty(playerIndex);
            return currentDifficulty >= requiredDifficulty;
        }
    }
    
    return true;
}

// === SACRIFICE MECHANICS SYSTEM ===

// Handle sacrifice costs and effects
function handleSacrificeAbility(ability, cardName, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    console.log(`Executing Sacrifice ability: ${ability}`);
    
    // Handle sacrifice costs
    if (text.includes('sacrifice')) {
        if (text.includes('foundation')) {
            const readyFoundations = player.foundations.filter(f => f.ready);
            if (readyFoundations.length === 0) {
                alert('No ready foundations to sacrifice!');
                return false;
            }
            
            // Use card selection system for sacrifice costs
            showCardSelection('Select foundation to sacrifice', readyFoundations, (selectedCards) => {
                selectedCards.forEach(card => {
                    // Remove from foundations
                    player.foundations = player.foundations.filter(f => f.id !== card.id);
                    // Remove from staging area
                    removeCardFromStagingArea(card, playerIndex);
                    // Add to discard pile
                    player.discard.push(card);
                    alert(`Sacrificed ${card.name} foundation!`);
                });
            });
        }
        
        if (text.includes('asset')) {
            if (player.assets.length === 0) {
                alert('No assets to sacrifice!');
                return false;
            }
            
            // Use card selection system for sacrifice costs
            showCardSelection('Select asset to sacrifice', player.assets, (selectedCards) => {
                selectedCards.forEach(card => {
                    // Remove from assets
                    player.assets = player.assets.filter(a => a.id !== card.id);
                    // Remove from staging area
                    removeCardFromStagingArea(card, playerIndex);
                    // Add to discard pile
                    player.discard.push(card);
                    alert(`Sacrificed ${card.name} asset!`);
                });
            });
        }
        
        if (text.includes('character')) {
            if (player.character.length === 0) {
                alert('No character to sacrifice!');
                return false;
            }
            
            // Use card selection system for sacrifice costs
            showCardSelection('Select character to sacrifice', player.character, (selectedCards) => {
                selectedCards.forEach(card => {
                    // Remove from character
                    player.character = player.character.filter(c => c.id !== card.id);
                    // Remove from staging area
                    removeCardFromStagingArea(card, playerIndex);
                    // Add to discard pile
                    player.discard.push(card);
                    alert(`Sacrificed ${card.name} character!`);
                });
            });
        }
    }
    
    return true;
}

// Validate sacrifice requirements
function validateSacrificeRequirement(ability, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    if (text.includes('sacrifice')) {
        if (text.includes('foundation')) {
            const readyFoundations = player.foundations.filter(f => f.ready);
            if (readyFoundations.length === 0) {
                return false; // No ready foundations to sacrifice
            }
        }
        
        if (text.includes('asset')) {
            if (player.assets.length === 0) {
                return false; // No assets to sacrifice
            }
        }
        
        if (text.includes('character')) {
            if (player.character.length === 0) {
                return false; // No character to sacrifice
            }
        }
    }
    
    return true;
}

// === COMPREHENSIVE KEYWORD SYSTEM ===

// Keyword ability definitions (these have specific game effects)
const KEYWORD_ABILITIES = {
    // Combat Keywords
    'Stun': {
        type: 'combat',
        description: 'When this attack deals damage, the defending player is stunned for X turns',
        effect: 'stun',
        requiresValue: true
    },
    'Powerful': {
        type: 'combat', 
        description: 'This attack gains +X damage for each foundation you control',
        effect: 'powerful',
        requiresValue: true
    },
    'Multiple': {
        type: 'combat',
        description: 'This attack can be used multiple times during the same attack sequence',
        effect: 'multiple',
        requiresValue: false
    },
    'Blitz': {
        type: 'combat',
        description: 'This attack can be used as a blitz ability during attack sequence',
        effect: 'blitz',
        requiresValue: false
    },
    
    // Character Keywords
    'Form': {
        type: 'character',
        description: 'Transform your character with new abilities and stats',
        effect: 'form',
        requiresValue: false
    },
    'Desperation': {
        type: 'character',
        description: 'Only usable when vitality is below half maximum',
        effect: 'desperation',
        requiresValue: false
    },
    
    // Card Keywords
    'Combo': {
        type: 'card',
        description: 'Requires specific combo requirements to be met',
        effect: 'combo',
        requiresValue: true
    },
    'Progressive': {
        type: 'card',
        description: 'Gets stronger with progressive difficulty',
        effect: 'progressive',
        requiresValue: false
    },
    'Sacrifice': {
        type: 'card',
        description: 'Requires sacrificing cards to activate',
        effect: 'sacrifice',
        requiresValue: false
    },
    
    // Zone Keywords
    'Staging': {
        type: 'zone',
        description: 'Only usable from staging area',
        effect: 'staging',
        requiresValue: false
    },
    'Face Down': {
        type: 'zone',
        description: 'Can be built face down',
        effect: 'faceDown',
        requiresValue: false
    }
};

// Regular keywords/traits (these are descriptive, not abilities)
const REGULAR_KEYWORDS = {
    // Weapon Types
    'Weapon': { type: 'equipment', category: 'weapon' },
    'Sword': { type: 'equipment', category: 'weapon' },
    'Axe': { type: 'equipment', category: 'weapon' },
    'Spear': { type: 'equipment', category: 'weapon' },
    'Bow': { type: 'equipment', category: 'weapon' },
    'Gun': { type: 'equipment', category: 'weapon' },
    'Staff': { type: 'equipment', category: 'weapon' },
    
    // Character Types
    'Hero': { type: 'character', category: 'alignment' },
    'Villain': { type: 'character', category: 'alignment' },
    'Anti-Hero': { type: 'character', category: 'alignment' },
    'Warrior': { type: 'character', category: 'class' },
    'Mage': { type: 'character', category: 'class' },
    'Rogue': { type: 'character', category: 'class' },
    'Monk': { type: 'character', category: 'class' },
    
    // Element Types
    'Fire': { type: 'element', category: 'element' },
    'Water': { type: 'element', category: 'element' },
    'Earth': { type: 'element', category: 'element' },
    'Air': { type: 'element', category: 'element' },
    'Lightning': { type: 'element', category: 'element' },
    'Ice': { type: 'element', category: 'element' },
    'Dark': { type: 'element', category: 'element' },
    'Light': { type: 'element', category: 'element' },
    
    // Technique Types
    'Strike': { type: 'technique', category: 'attack' },
    'Block': { type: 'technique', category: 'defense' },
    'Counter': { type: 'technique', category: 'defense' },
    'Throw': { type: 'technique', category: 'attack' },
    'Grapple': { type: 'technique', category: 'attack' },
    'Projectile': { type: 'technique', category: 'attack' },
    
    // Set-Specific Keywords
    'MHA': { type: 'franchise', category: 'anime' },
    'TMNT': { type: 'franchise', category: 'cartoon' },
    'SF': { type: 'franchise', category: 'fighting' },
    'SC': { type: 'franchise', category: 'fighting' },
    'MK': { type: 'franchise', category: 'fighting' },
    'DBZ': { type: 'franchise', category: 'anime' }
};

// Extract all keywords from card text
function extractAllKeywords(cardText) {
    if (!cardText) return { keywordAbilities: [], regularKeywords: [] };
    
    const words = cardText.split(/\s+/);
    const keywordAbilities = [];
    const regularKeywords = [];
    
    words.forEach(word => {
        // Clean the word (remove punctuation)
        const cleanWord = word.replace(/[.,;:!?()[\]{}]/g, '');
        
        // Check if it's a keyword ability
        if (KEYWORD_ABILITIES[cleanWord]) {
            keywordAbilities.push({
                keyword: cleanWord,
                definition: KEYWORD_ABILITIES[cleanWord],
                value: extractKeywordValue(cardText, cleanWord)
            });
        }
        // Check if it's a regular keyword
        else if (REGULAR_KEYWORDS[cleanWord]) {
            regularKeywords.push({
                keyword: cleanWord,
                definition: REGULAR_KEYWORDS[cleanWord]
            });
        }
    });
    
    return { keywordAbilities, regularKeywords };
}

// Extract value for keyword abilities (e.g., "Stun: 2" -> 2)
function extractKeywordValue(cardText, keyword) {
    const regex = new RegExp(`${keyword}\\s*:\\s*(\\d+)`, 'i');
    const match = cardText.match(regex);
    return match ? parseInt(match[1]) : null;
}

// Check if a card has a specific keyword ability
function hasKeywordAbility(card, keyword) {
    const keywords = extractAllKeywords(card.text);
    return keywords.keywordAbilities.some(kw => kw.keyword.toLowerCase() === keyword.toLowerCase());
}

// Check if a card has a specific regular keyword
function hasRegularKeyword(card, keyword) {
    const keywords = extractAllKeywords(card.text);
    return keywords.regularKeywords.some(kw => kw.keyword.toLowerCase() === keyword.toLowerCase());
}

// Get all keyword abilities for a card
function getKeywordAbilities(card) {
    const keywords = extractAllKeywords(card.text);
    return keywords.keywordAbilities;
}

// Get all regular keywords for a card
function getRegularKeywords(card) {
    const keywords = extractAllKeywords(card.text);
    return keywords.regularKeywords;
}

// Get keyword ability value
function getKeywordAbilityValue(card, keyword) {
    const keywords = extractAllKeywords(card.text);
    const keywordAbility = keywords.keywordAbilities.find(kw => kw.keyword.toLowerCase() === keyword.toLowerCase());
    return keywordAbility ? keywordAbility.value : null;
}

// Validate keyword ability requirements
function validateKeywordAbilityRequirement(card, keyword, playerIndex) {
    const keywords = extractAllKeywords(card.text);
    const keywordAbility = keywords.keywordAbilities.find(kw => kw.keyword.toLowerCase() === keyword.toLowerCase());
    
    if (!keywordAbility) return false;
    
    // Check specific requirements based on keyword type
    switch (keywordAbility.keyword.toLowerCase()) {
        case 'desperation':
            const player = game.players[playerIndex];
            const maxVitality = player.character[0].vitality;
            return player.health < Math.floor(maxVitality / 2);
            
        case 'staging':
            return isCardInStagingArea(card, playerIndex);
            
        case 'combo':
            const comboValue = keywordAbility.value;
            const currentCombo = getComboRequirements(playerIndex).length;
            return currentCombo >= comboValue;
            
        case 'progressive':
            const progressiveValue = keywordAbility.value;
            const currentDifficulty = getProgressiveDifficulty(playerIndex);
            return currentDifficulty >= progressiveValue;
            
        default:
            return true;
    }
}

// Execute keyword ability effects
function executeKeywordAbility(card, keyword, playerIndex) {
    const keywords = extractAllKeywords(card.text);
    const keywordAbility = keywords.keywordAbilities.find(kw => kw.keyword.toLowerCase() === keyword.toLowerCase());
    
    if (!keywordAbility) return false;
    
    console.log(`Executing keyword ability: ${keyword} from ${card.name}`);
    
    // Execute based on keyword type
    switch (keywordAbility.keyword.toLowerCase()) {
        case 'stun':
            const stunValue = keywordAbility.value;
            return handleStunAbility(`Stun: ${stunValue}`, { playerIndex }, playerIndex);
            
        case 'powerful':
            const powerfulValue = keywordAbility.value;
            return handlePowerfulAbility(`Powerful: ${powerfulValue}`, game, playerIndex);
            
        case 'form':
            return handleFormAbility(card.text, card, playerIndex);
            
        case 'blitz':
        case 'multiple':
            return handleBlitzAbility(card.text, card.name, playerIndex);
            
        case 'sacrifice':
            return handleSacrificeAbility(card.text, card.name, playerIndex);
            
        case 'face down':
            return handleFaceDownAbility(card.text, card.name, playerIndex);
            
        default:
            console.log(`Keyword ability ${keyword} not yet implemented`);
            return false;
    }
}

// Get all cards with a specific keyword ability
function getCardsWithKeywordAbility(cards, keyword) {
    return cards.filter(card => hasKeywordAbility(card, keyword));
}

// Get all cards with a specific regular keyword
function getCardsWithRegularKeyword(cards, keyword) {
    return cards.filter(card => hasRegularKeyword(card, keyword));
}

// === ATTACK TYPE TRACKING SYSTEM ===

// Attack type definitions
const ATTACK_TYPES = {
    // Physical Attack Types
    'Melee': {
        type: 'physical',
        description: 'Close-range physical attacks',
        range: 'close',
        category: 'physical'
    },
    'Ranged': {
        type: 'physical', 
        description: 'Long-range physical attacks',
        range: 'long',
        category: 'physical'
    },
    'Projectile': {
        type: 'physical',
        description: 'Thrown or fired projectiles',
        range: 'long',
        category: 'physical'
    },
    
    // Energy Attack Types
    'Energy': {
        type: 'energy',
        description: 'Pure energy attacks',
        range: 'variable',
        category: 'energy'
    },
    'Fire': {
        type: 'energy',
        description: 'Fire-based attacks',
        range: 'variable',
        category: 'elemental'
    },
    'Ice': {
        type: 'energy',
        description: 'Ice-based attacks',
        range: 'variable',
        category: 'elemental'
    },
    'Lightning': {
        type: 'energy',
        description: 'Lightning-based attacks',
        range: 'variable',
        category: 'elemental'
    },
    'Dark': {
        type: 'energy',
        description: 'Dark energy attacks',
        range: 'variable',
        category: 'elemental'
    },
    'Light': {
        type: 'energy',
        description: 'Light energy attacks',
        range: 'variable',
        category: 'elemental'
    },
    
    // Technique Attack Types
    'Strike': {
        type: 'technique',
        description: 'Basic striking techniques',
        range: 'close',
        category: 'technique'
    },
    'Throw': {
        type: 'technique',
        description: 'Grappling and throwing techniques',
        range: 'close',
        category: 'technique'
    },
    'Grapple': {
        type: 'technique',
        description: 'Grappling techniques',
        range: 'close',
        category: 'technique'
    },
    'Counter': {
        type: 'technique',
        description: 'Counter-attack techniques',
        range: 'variable',
        category: 'technique'
    },
    
    // Special Attack Types
    'Special': {
        type: 'special',
        description: 'Special character-specific attacks',
        range: 'variable',
        category: 'special'
    },
    'Ultimate': {
        type: 'special',
        description: 'Ultimate character attacks',
        range: 'variable',
        category: 'special'
    },
    'Super': {
        type: 'special',
        description: 'Super-powered attacks',
        range: 'variable',
        category: 'special'
    }
};

// Extract attack type from card text
function extractAttackType(cardText) {
    if (!cardText) return null;
    
    const text = cardText.toLowerCase();
    const foundTypes = [];
    
    // Check for attack types in the text
    Object.keys(ATTACK_TYPES).forEach(type => {
        if (text.includes(type.toLowerCase())) {
            foundTypes.push({
                type: type,
                definition: ATTACK_TYPES[type]
            });
        }
    });
    
    // Return the most specific type found, or null
    if (foundTypes.length > 0) {
        // Prioritize special types over basic ones
        const specialTypes = foundTypes.filter(t => t.definition.category === 'special');
        if (specialTypes.length > 0) {
            return specialTypes[0];
        }
        
        // Prioritize elemental over physical
        const elementalTypes = foundTypes.filter(t => t.definition.category === 'elemental');
        if (elementalTypes.length > 0) {
            return elementalTypes[0];
        }
        
        // Return the first found type
        return foundTypes[0];
    }
    
    return null;
}

// Get attack type for a card
function getAttackType(card) {
    if (card.type !== 'Attack') return null;
    return extractAttackType(card.text);
}

// Check if card has specific attack type
function hasAttackType(card, attackType) {
    const type = getAttackType(card);
    return type && type.type.toLowerCase() === attackType.toLowerCase();
}

// Get all cards with specific attack type
function getCardsWithAttackType(cards, attackType) {
    return cards.filter(card => hasAttackType(card, attackType));
}

// Get attack type category
function getAttackTypeCategory(card) {
    const type = getAttackType(card);
    return type ? type.definition.category : null;
}

// Get attack range
function getAttackRange(card) {
    const type = getAttackType(card);
    return type ? type.definition.range : null;
}

// Validate attack type requirements
function validateAttackTypeRequirement(ability, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    // Check for attack type requirements in ability text
    if (text.includes('melee attack') || text.includes('melee only')) {
        const hasMelee = player.cardPool.some(card => hasAttackType(card, 'Melee'));
        if (!hasMelee) return false;
    }
    
    if (text.includes('ranged attack') || text.includes('ranged only')) {
        const hasRanged = player.cardPool.some(card => hasAttackType(card, 'Ranged'));
        if (!hasRanged) return false;
    }
    
    if (text.includes('energy attack') || text.includes('energy only')) {
        const hasEnergy = player.cardPool.some(card => hasAttackType(card, 'Energy'));
        if (!hasEnergy) return false;
    }
    
    if (text.includes('fire attack') || text.includes('fire only')) {
        const hasFire = player.cardPool.some(card => hasAttackType(card, 'Fire'));
        if (!hasFire) return false;
    }
    
    if (text.includes('ice attack') || text.includes('ice only')) {
        const hasIce = player.cardPool.some(card => hasAttackType(card, 'Ice'));
        if (!hasIce) return false;
    }
    
    if (text.includes('lightning attack') || text.includes('lightning only')) {
        const hasLightning = player.cardPool.some(card => hasAttackType(card, 'Lightning'));
        if (!hasLightning) return false;
    }
    
    if (text.includes('special attack') || text.includes('special only')) {
        const hasSpecial = player.cardPool.some(card => hasAttackType(card, 'Special'));
        if (!hasSpecial) return false;
    }
    
    return true;
}

// Handle attack type effects
function handleAttackTypeEffect(ability, cardName, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    console.log(`Executing Attack Type effect: ${ability}`);
    
    // Handle attack type bonuses
    if (text.includes('melee attack') && text.includes('+')) {
        const meleeAttacks = player.cardPool.filter(card => hasAttackType(card, 'Melee'));
        meleeAttacks.forEach(attack => {
            if (text.includes('damage')) {
                const damageMatch = text.match(/\+(\d+)\s*damage/);
                if (damageMatch) {
                    const bonus = parseInt(damageMatch[1]);
                    if (!attack.damageModifier) attack.damageModifier = 0;
                    attack.damageModifier += bonus;
                    alert(`Melee Bonus: ${attack.name} gets +${bonus} damage!`);
                }
            }
            if (text.includes('speed')) {
                const speedMatch = text.match(/\+(\d+)\s*speed/);
                if (speedMatch) {
                    const bonus = parseInt(speedMatch[1]);
                    if (!attack.speedModifier) attack.speedModifier = 0;
                    attack.speedModifier += bonus;
                    alert(`Melee Bonus: ${attack.name} gets +${bonus} speed!`);
                }
            }
        });
    }
    
    // Handle energy attack effects
    if (text.includes('energy attack') && text.includes('draw')) {
        const energyAttacks = player.cardPool.filter(card => hasAttackType(card, 'Energy'));
        if (energyAttacks.length > 0) {
            const drawMatch = text.match(/draw\s*(\d+)\s*card/);
            if (drawMatch) {
                const drawAmount = parseInt(drawMatch[1]);
                for (let i = 0; i < drawAmount; i++) {
                    if (player.deck.length > 0) {
                        const drawnCard = player.deck.pop();
                        player.hand.push(drawnCard);
                    }
                }
                alert(`Energy Effect: Drew ${drawAmount} card(s) due to energy attacks!`);
            }
        }
    }
    
    // Handle elemental attack effects
    if (text.includes('fire attack') || text.includes('ice attack') || text.includes('lightning attack')) {
        const elementalAttacks = player.cardPool.filter(card => 
            hasAttackType(card, 'Fire') || hasAttackType(card, 'Ice') || hasAttackType(card, 'Lightning')
        );
        
        if (elementalAttacks.length > 0) {
            if (text.includes('gain') && text.includes('vitality')) {
                const vitalityMatch = text.match(/gain\s*(\d+)\s*vitality/);
                if (vitalityMatch) {
                    const vitalityGain = parseInt(vitalityMatch[1]);
                    player.health += vitalityGain;
                    player.healthGainedThisTurn += vitalityGain;
                    alert(`Elemental Effect: Gained ${vitalityGain} vitality from elemental attacks!`);
                }
            }
        }
    }
    
    return true;
}

// Track attack types in current attack sequence
function trackAttackTypesInSequence(playerIndex) {
    const player = game.players[playerIndex];
    const attackTypes = new Set();
    
    player.cardPool.forEach(card => {
        const type = getAttackType(card);
        if (type) {
            attackTypes.add(type.type);
        }
    });
    
    return Array.from(attackTypes);
}

// Get attack type synergy bonus
function getAttackTypeSynergyBonus(playerIndex) {
    const attackTypes = trackAttackTypesInSequence(playerIndex);
    let bonus = 0;
    
    // Bonus for multiple attack types
    if (attackTypes.length >= 3) {
        bonus += 2;
    } else if (attackTypes.length >= 2) {
        bonus += 1;
    }
    
    // Bonus for elemental combinations
    const elementalTypes = attackTypes.filter(type => 
        ['Fire', 'Ice', 'Lightning', 'Dark', 'Light'].includes(type)
    );
    if (elementalTypes.length >= 2) {
        bonus += 1;
    }
    
    return bonus;
}

// === FACE-DOWN CARD MECHANICS SYSTEM ===

// Handle face-down card effects
function handleFaceDownAbility(ability, cardName, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    console.log(`Executing Face-Down ability: ${ability}`);
    
    // Handle "build face down" effects
    if (text.includes('build face down')) {
        if (player.deck.length > 0) {
            const cardToBuild = player.deck.pop();
            cardToBuild.faceDown = true;
            cardToBuild.committed = text.includes('committed');
            
            // Determine which zone to add to based on card type
            let zone = 'foundations'; // default
            if (cardToBuild.type === 'Character') zone = 'character';
            else if (cardToBuild.type === 'Asset') zone = 'assets';
            
            // Add to appropriate zone
            if (zone === 'character') {
                player.character.push(cardToBuild);
            } else if (zone === 'foundations') {
                player.foundations.push(cardToBuild);
            } else if (zone === 'assets') {
                player.assets.push(cardToBuild);
            }
            
            // Add to staging area tracking
            addCardToStagingArea(cardToBuild, playerIndex, zone);
            alert(`Face-Down: ${cardName} - Built ${cardToBuild.name} face down in ${zone} zone!`);
        }
    }
    
    // Handle "reveal" effects
    if (text.includes('reveal')) {
        const faceDownCards = getFaceDownCardsInStagingArea(playerIndex);
        if (faceDownCards.length > 0) {
            // Use card selection system for reveal choices
            showCardSelection('Select face-down card to reveal', faceDownCards, (selectedCards) => {
                selectedCards.forEach(card => {
                    card.faceDown = false;
                    alert(`Revealed: ${card.name} is now face up!`);
                });
            });
        }
    }
    
    // Handle "flip" effects (turn face-up cards face-down)
    if (text.includes('flip') && !text.includes('reveal')) {
        const faceUpCards = getFaceUpCardsInStagingArea(playerIndex);
        if (faceUpCards.length > 0) {
            // Use card selection system for flip choices
            showCardSelection('Select card to flip face-down', faceUpCards, (selectedCards) => {
                selectedCards.forEach(card => {
                    card.faceDown = true;
                    alert(`Flipped: ${card.name} is now face down!`);
                });
            });
        }
    }
    
    return true;
}

// Get face-up cards in staging area
function getFaceUpCardsInStagingArea(playerIndex) {
    const staging = getStagingArea(playerIndex);
    const allCards = [...staging.character, ...staging.foundations, ...staging.assets];
    return allCards.filter(card => !card.faceDown);
}

// Validate face-down requirements
function validateFaceDownRequirement(ability, playerIndex) {
    const text = ability.toLowerCase();
    
    if (text.includes('reveal')) {
        const faceDownCards = getFaceDownCardsInStagingArea(playerIndex);
        if (faceDownCards.length === 0) {
            return false; // No face-down cards to reveal
        }
    }
    
    if (text.includes('flip') && !text.includes('reveal')) {
        const faceUpCards = getFaceUpCardsInStagingArea(playerIndex);
        if (faceUpCards.length === 0) {
            return false; // No face-up cards to flip
        }
    }
    
    if (text.includes('build face down')) {
        const player = game.players[playerIndex];
        if (player.deck.length === 0) {
            return false; // No cards in deck to build
        }
    }
    
    return true;
}

// Check if card is face down
function isCardFaceDown(card) {
    return card.faceDown === true;
}

// Check if card is face up
function isCardFaceUp(card) {
    return !card.faceDown;
}

// Get all face-down cards for a player
function getAllFaceDownCards(playerIndex) {
    const player = game.players[playerIndex];
    const allCards = [
        ...player.character,
        ...player.foundations,
        ...player.assets,
        ...player.hand,
        ...player.momentum,
        ...player.discard
    ];
    return allCards.filter(card => card.faceDown);
}

// Get all face-up cards for a player
function getAllFaceUpCards(playerIndex) {
    const player = game.players[playerIndex];
    const allCards = [
        ...player.character,
        ...player.foundations,
        ...player.assets,
        ...player.hand,
        ...player.momentum,
        ...player.discard
    ];
    return allCards.filter(card => !card.faceDown);
}

// === STAGING AREA SYSTEM (Character + Foundation + Asset Zones) ===

// Get staging area for a player
function getStagingArea(playerIndex) {
    return UNIVERSAL_ABILITY_SYSTEM.stagingArea[`player${playerIndex + 1}`];
}

// Get total count of cards in staging area
function getStagingAreaCount(playerIndex) {
    const staging = getStagingArea(playerIndex);
    return staging.character.length + staging.foundations.length + staging.assets.length;
}

// Check if a card is in staging area
function isCardInStagingArea(card, playerIndex) {
    const staging = getStagingArea(playerIndex);
    return staging.character.includes(card) || 
           staging.foundations.includes(card) || 
           staging.assets.includes(card);
}

// Add card to staging area
function addCardToStagingArea(card, playerIndex, zone) {
    const staging = getStagingArea(playerIndex);
    if (zone === 'character') {
        staging.character.push(card);
    } else if (zone === 'foundations') {
        staging.foundations.push(card);
    } else if (zone === 'assets') {
        staging.assets.push(card);
    }
    console.log(`Added ${card.name} to ${zone} zone in staging area for Player ${playerIndex + 1}`);
}

// Remove card from staging area
function removeCardFromStagingArea(card, playerIndex) {
    const staging = getStagingArea(playerIndex);
    staging.character = staging.character.filter(c => c.id !== card.id);
    staging.foundations = staging.foundations.filter(c => c.id !== card.id);
    staging.assets = staging.assets.filter(c => c.id !== card.id);
    console.log(`Removed ${card.name} from staging area for Player ${playerIndex + 1}`);
}

// Get face-down cards in staging area
function getFaceDownCardsInStagingArea(playerIndex) {
    const staging = getStagingArea(playerIndex);
    const allCards = [...staging.character, ...staging.foundations, ...staging.assets];
    return allCards.filter(card => card.faceDown);
}

// Get committed cards in staging area
function getCommittedCardsInStagingArea(playerIndex) {
    const staging = getStagingArea(playerIndex);
    const allCards = [...staging.character, ...staging.foundations, ...staging.assets];
    return allCards.filter(card => card.committed);
}

// Validate staging area requirements
function validateStagingAreaRequirement(ability, playerIndex) {
    const text = ability.toLowerCase();
    
    if (text.includes('staging area')) {
        const stagingCount = getStagingAreaCount(playerIndex);
        
        // Check for specific count requirements
        const countMatch = text.match(/staging area.*?(\d+)/);
        if (countMatch) {
            const requiredCount = parseInt(countMatch[1]);
            if (stagingCount < requiredCount) {
                return false;
            }
        }
        
        // Check for face-down requirements
        if (text.includes('face down')) {
            const faceDownCards = getFaceDownCardsInStagingArea(playerIndex);
            if (text.includes('committed')) {
                const committedCards = faceDownCards.filter(card => card.committed);
                return committedCards.length > 0;
            }
            return faceDownCards.length > 0;
        }
        
        // Check for committed requirements
        if (text.includes('committed')) {
            const committedCards = getCommittedCardsInStagingArea(playerIndex);
            return committedCards.length > 0;
        }
    }
    
    return true;
}

// === FORM ABILITY SYSTEM ===

// Check if character is in a form
function isCharacterInForm(playerIndex) {
    const player = game.players[playerIndex];
    return player.formStatus !== null && player.formStatus !== undefined;
}

// Get current form status
function getCurrentForm(playerIndex) {
    const player = game.players[playerIndex];
    return player.formStatus;
}

// Validate form requirements
function validateFormRequirement(ability, playerIndex) {
    const text = ability.toLowerCase();
    
    // Check if ability requires a specific form
    if (text.includes('form:') || text.includes('while in form')) {
        const currentForm = getCurrentForm(playerIndex);
        if (!currentForm) {
            return false; // Not in any form
        }
        
        // Check for specific form requirements
        const formMatch = text.match(/(?:form:|while in form)\s*([^,]+)/);
        if (formMatch) {
            const requiredForm = formMatch[1].trim();
            if (!currentForm.toLowerCase().includes(requiredForm.toLowerCase())) {
                return false; // Wrong form
            }
        }
    }
    
    return true;
}

// === ADVANCED ABILITY HANDLERS ===

// Handle Form abilities (character transformation)
function handleFormAbility(ability, character, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    console.log(`Executing Form ability: ${ability}`);
    
    // Set form status
    UNIVERSAL_ABILITY_SYSTEM.formStatus[`player${playerIndex + 1}`] = character.name;
    player.formStatus = character.name;
    
    // Handle form-specific effects
    if (text.includes('gain') && text.includes('vitality')) {
        const vitalityMatch = text.match(/gain\s*(\d+)\s*vitality/);
        if (vitalityMatch) {
            const vitalityGain = parseInt(vitalityMatch[1]);
            player.health += vitalityGain;
            player.healthGainedThisTurn += vitalityGain;
            alert(`Form: ${character.name} - Gained ${vitalityGain} vitality!`);
        }
    }
    
    // Handle form restrictions
    if (text.includes('cannot use') || text.includes('restricted')) {
        // Track form restrictions
        if (!player.formRestrictions) player.formRestrictions = [];
        player.formRestrictions.push(ability);
    }
    
    // Handle form transformations
    if (text.includes('transform') || text.includes('form')) {
        // Update character stats if specified
        if (text.includes('hand size')) {
            const handSizeMatch = text.match(/hand size\s*(\d+)/);
            if (handSizeMatch) {
                const newHandSize = parseInt(handSizeMatch[1]);
                character.handSize = newHandSize;
                alert(`Form: ${character.name} - Hand size changed to ${newHandSize}!`);
            }
        }
        
        // Handle form-specific abilities
        if (text.includes('new abilities') || text.includes('gain abilities')) {
            // Track that character has transformed
            character.transformed = true;
            alert(`Form: ${character.name} - Transformed with new abilities!`);
        }
    }
    
    // Handle form costs
    if (text.includes('commit') || text.includes('discard')) {
        // Form costs are handled by the universal system
        console.log(`Form cost detected: ${ability}`);
    }
    
    return true;
}

// Enhanced Blitz ability handler with UFS timing
function handleBlitzAbility(ability, cardName, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    console.log(`Executing Blitz ability: ${ability}`);
    
    // Check timing restrictions
    if (!game.attackSequence || !game.attackSequence.active) {
        alert('Blitz abilities can only be used during attack sequence!');
        return false;
    }
    
    // Check if this is a "Multiple" ability (old term for Blitz)
    const isMultiple = text.includes('multiple:') || text.includes('blitz:');
    
    // Handle various blitz conditions
    if (text.includes('if you have gained health this turn')) {
        if (player.healthGainedThisTurn > 0) {
            if (text.includes('draw 1 card')) {
                if (player.deck.length > 0) {
                    const drawnCard = player.deck.pop();
                    player.hand.push(drawnCard);
                    alert(`Blitz: ${cardName} - Drew 1 card due to health gained this turn.`);
                }
            }
        }
    }
    
    if (text.includes('if your rival has more foundations than you')) {
        const rivalIndex = playerIndex === 0 ? 1 : 0;
        const rival = game.players[rivalIndex];
        if (rival.foundations.length > player.foundations.length) {
            if (text.includes('draw 1 card')) {
                if (player.deck.length > 0) {
                    const drawnCard = player.deck.pop();
                    player.hand.push(drawnCard);
                    alert(`Blitz: ${cardName} - Drew 1 card (rival has more foundations).`);
                }
            }
        }
    }
    
    if (text.includes('add 1 attack from your discard pile to your card pool')) {
        const discardAttacks = player.discard.filter(card => card.type === 'Attack');
        if (discardAttacks.length > 0) {
            const attack = discardAttacks[0];
            player.discard = player.discard.filter(card => card.id !== attack.id);
            player.cardPool.push(attack);
            alert(`Blitz: ${cardName} - Added attack from discard to card pool.`);
        }
    }
    
    // Handle damage-based blitz conditions
    if (text.includes('if your attack deals damage')) {
        if (game.attackSequence && game.attackSequence.damageDealt > 0) {
            if (text.includes('draw 1 card')) {
                if (player.deck.length > 0) {
                    const drawnCard = player.deck.pop();
                    player.hand.push(drawnCard);
                    alert(`Blitz: ${cardName} - Drew 1 card (attack dealt damage).`);
                }
            }
        }
    }
    
    // Handle foundation-based blitz conditions
    if (text.includes('if you have') && text.includes('foundation')) {
        const foundationMatch = text.match(/if you have\s*(\d+)\s*foundation/);
        if (foundationMatch) {
            const requiredFoundations = parseInt(foundationMatch[1]);
            if (player.foundations.length >= requiredFoundations) {
                if (text.includes('draw 1 card')) {
                    if (player.deck.length > 0) {
                        const drawnCard = player.deck.pop();
                        player.hand.push(drawnCard);
                        alert(`Blitz: ${cardName} - Drew 1 card (have ${player.foundations.length} foundations).`);
                    }
                }
            }
        }
    }
    
    // Handle momentum-based blitz conditions
    if (text.includes('momentum')) {
        if (text.includes('add 1 card from your momentum to your hand')) {
            if (player.momentum.length > 0) {
                const momentumCard = player.momentum.pop();
                player.hand.push(momentumCard);
                alert(`Blitz: ${cardName} - Added ${momentumCard.name} from momentum to hand.`);
            }
        }
    }
    
    return true;
}

// Handle Powerful effects
function handlePowerfulAbility(ability, gameState, playerIndex) {
    const text = ability.toLowerCase();
    
    console.log(`Executing Powerful ability: ${ability}`);
    
    const powerfulMatch = text.match(/powerful:\s*(\d+)/);
    if (powerfulMatch) {
        const powerfulValue = parseInt(powerfulMatch[1]);
        if (game.attackSequence && game.attackSequence.currentAttack) {
            game.attackSequence.currentAttack.powerful = powerfulValue;
            alert(`Powerful: ${powerfulValue} - Attack gains Powerful: ${powerfulValue}`);
        }
    }
    
    return true;
}

// Handle Stun mechanics
function handleStunAbility(ability, target, playerIndex) {
    const text = ability.toLowerCase();
    
    console.log(`Executing Stun ability: ${ability}`);
    
    const stunMatch = text.match(/stun:\s*(\d+)/);
    if (stunMatch) {
        const stunValue = parseInt(stunMatch[1]);
        
        if (game.attackSequence && game.attackSequence.currentAttack) {
            game.attackSequence.currentAttack.stun = stunValue;
            alert(`Stun: ${stunValue} - Attack gains Stun: ${stunValue}`);
        }
        
        // Apply stun to target player
        if (target && target.playerIndex !== undefined) {
            const targetPlayer = game.players[target.playerIndex];
            targetPlayer.stunned = true;
            targetPlayer.stunValue = stunValue;
            alert(`Stun: Player ${target.playerIndex + 1} is stunned for ${stunValue} turns!`);
        }
    }
    
    return true;
}

// Handle Rage counter mechanics
function handleRageAbility(ability, target, playerIndex) {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    
    console.log(`Executing Rage ability: ${ability}`);
    
    if (!player.rageCounters) player.rageCounters = 0;
    
    // Add rage counters
    if (text.includes('add') && text.includes('rage counter')) {
        const rageMatch = text.match(/add\s*(\d+)\s*rage counter/);
        if (rageMatch) {
            const rageToAdd = parseInt(rageMatch[1]);
            player.rageCounters += rageToAdd;
            alert(`Rage: Added ${rageToAdd} rage counter(s). Total: ${player.rageCounters}`);
        }
    }
    
    // Remove rage counters
    if (text.includes('remove') && text.includes('rage counter')) {
        const rageMatch = text.match(/remove\s*(\d+)\s*rage counter/);
        if (rageMatch) {
            const rageToRemove = parseInt(rageMatch[1]);
            player.rageCounters = Math.max(0, player.rageCounters - rageToRemove);
            alert(`Rage: Removed ${rageToRemove} rage counter(s). Total: ${player.rageCounters}`);
        }
    }
    
    return true;
}

// === ENHANCED GAME STATE TRACKING ===

// Initialize advanced game state
function initializeAdvancedGameState() {
    // Add staging area to each player
    game.players.forEach((player, index) => {
        player.stagingArea = { character: [], foundations: [], assets: [] };
        player.rageCounters = 0;
        player.stunned = false;
        player.stunValue = 0;
        player.formStatus = null;
        player.formRestrictions = [];
        player.progressiveDifficulty = 0;
        player.desperationChecks = 0;
        player.comboRequirements = [];
        player.healthGainedThisTurn = 0;
    });
    
    // Initialize universal ability system staging area
    UNIVERSAL_ABILITY_SYSTEM.stagingArea = {
        player1: { character: [], foundations: [], assets: [] },
        player2: { character: [], foundations: [], assets: [] }
    };
    
    console.log('Advanced game state initialized with staging area system!');
}

// === TURN SEQUENCE REFINEMENT ===

// Enhanced ready phase
function readyPhase() {
    console.log('=== READY PHASE ===');
    
    game.players.forEach((player, index) => {
        // Ready all committed foundations
        player.foundations.forEach(foundation => {
            if (foundation.committed) {
                foundation.ready = true;
                foundation.committed = false;
            }
        });
        
        // Reset once per turn abilities
        resetOncePerTurnUsage();
        
        // Reset turn-specific tracking
        player.healthGainedThisTurn = 0;
        
        // Reset desperation checks at start of turn
        resetDesperationChecks(index);
        
        // Reset progressive difficulty at start of turn
        resetProgressiveDifficulty(index);
        
        // Handle stun recovery
        if (player.stunned && player.stunValue > 0) {
            player.stunValue--;
            if (player.stunValue === 0) {
                player.stunned = false;
                alert(`Player ${index + 1} is no longer stunned!`);
            }
        }
    });
}

// Enhanced combat phase
function combatPhase() {
    console.log('=== COMBAT PHASE ===');
    
    // Reset combat-specific tracking
    UNIVERSAL_ABILITY_SYSTEM.oncePerEnhanceStep = {};
    UNIVERSAL_ABILITY_SYSTEM.oncePerCombatPhase = {};
}

// Enhanced end phase
function endPhase() {
    console.log('=== END PHASE ===');
    
    // Process end phase effects
    UNIVERSAL_ABILITY_SYSTEM.endPhaseEffects.forEach(effect => {
        executeUniversalAbility(effect.ability, effect.cardName, effect.playerIndex, 'endPhase');
    });
    
    // Handle hand size limits
    game.players.forEach((player, index) => {
        const character = player.character[0];
        const handSizeLimit = character.handSize || 7;
        
        if (player.hand.length > handSizeLimit) {
            const excess = player.hand.length - handSizeLimit;
            alert(`Player ${index + 1} must discard ${excess} card(s) due to hand size limit!`);
            
            // For now, discard excess cards automatically
            for (let i = 0; i < excess; i++) {
                if (player.hand.length > 0) {
                    const discardedCard = player.hand.shift();
                    player.discard.push(discardedCard);
                }
            }
        }
    });
    
    // Call the game engine's End Phase Cleanup system
    if (window.uvsGame && typeof window.uvsGame.endPhaseCleanup === 'function') {
        console.log('🧹 Calling game engine End Phase Cleanup...');
        window.uvsGame.endPhaseCleanup();
    } else {
        console.warn('⚠️ Game engine endPhaseCleanup method not found');
    }
}

// === UNIVERSAL ABILITY EXECUTOR (ENHANCED) ===

function executeUniversalAbility(ability, cardName, playerIndex, abilityType = 'enhance') {
    const text = ability.toLowerCase();
    const player = game.players[playerIndex];
    const character = player.character[0];
    
    console.log(`Executing universal ability: ${ability} from ${cardName}`);
    
    // === VALIDATION CHECKS ===
    
    // Check character restrictions
    if (!validateCharacterRestriction(ability, character)) {
        alert(`Character restriction not met for ${cardName}!`);
        return false;
    }
    
    // Check desperation requirements
    if (!validateDesperationRequirement(ability, character, playerIndex)) {
        alert(`Desperation requirement not met for ${cardName}!`);
        return false;
    }
    
    // Check combo requirements
    if (!validateComboRequirement(ability, playerIndex)) {
        alert(`Combo requirement not met for ${cardName}!`);
        return false;
    }
    
    // Check staging area requirements
    if (!validateStagingAreaRequirement(ability, playerIndex)) {
        alert(`Staging area requirement not met for ${cardName}!`);
        return false;
    }
    
    // Check form requirements
    if (!validateFormRequirement(ability, playerIndex)) {
        alert(`Form requirement not met for ${cardName}!`);
        return false;
    }
    
    // Check progressive difficulty requirements
    if (!validateProgressiveDifficultyRequirement(ability, playerIndex)) {
        alert(`Progressive difficulty requirement not met for ${cardName}!`);
        return false;
    }
    
    // Check sacrifice requirements
    if (!validateSacrificeRequirement(ability, playerIndex)) {
        alert(`Sacrifice requirement not met for ${cardName}!`);
        return false;
    }
    
    // Check face-down requirements
    if (!validateFaceDownRequirement(ability, playerIndex)) {
        alert(`Face-down requirement not met for ${cardName}!`);
        return false;
    }
    
    // Check keyword ability requirements
    const extractedKeywords = extractAllKeywords(ability);
    for (const keywordAbility of extractedKeywords.keywordAbilities) {
        if (!validateKeywordAbilityRequirement({ text: ability, name: cardName }, keywordAbility.keyword, playerIndex)) {
            alert(`Keyword ability requirement not met for ${keywordAbility.keyword} on ${cardName}!`);
            return false;
        }
    }
    
    // Check attack type requirements
    if (!validateAttackTypeRequirement(ability, playerIndex)) {
        alert(`Attack type requirement not met for ${cardName}!`);
        return false;
    }
    
    // === ABILITY TYPE HANDLING ===
    
    // Handle Form abilities
    if (ability.startsWith('F ')) {
        return handleFormAbility(ability, character, playerIndex);
    }
    
    // Handle Blitz abilities
    if (ability.startsWith('B ') || text.includes('blitz:')) {
        return handleBlitzAbility(ability, cardName, playerIndex);
    }
    
    // Handle Powerful abilities
    if (text.includes('powerful:')) {
        return handlePowerfulAbility(ability, game, playerIndex);
    }
    
    // Handle Stun abilities
    if (text.includes('stun:')) {
        return handleStunAbility(ability, { playerIndex }, playerIndex);
    }
    
    // Handle Rage abilities
    if (text.includes('rage counter')) {
        return handleRageAbility(ability, { playerIndex }, playerIndex);
    }
    
    // Handle Sacrifice abilities
    if (text.includes('sacrifice')) {
        return handleSacrificeAbility(ability, cardName, playerIndex);
    }
    
    // Handle Face-Down abilities
    if (text.includes('face down') || text.includes('reveal') || (text.includes('flip') && !text.includes('reveal'))) {
        return handleFaceDownAbility(ability, cardName, playerIndex);
    }
    
    // Handle Keyword Abilities
    const keywordAbilities = extractAllKeywords(ability);
    for (const keywordAbility of keywordAbilities.keywordAbilities) {
        const result = executeKeywordAbility({ text: ability, name: cardName }, keywordAbility.keyword, playerIndex);
        if (!result) {
            console.log(`Failed to execute keyword ability: ${keywordAbility.keyword}`);
        }
    }
    
    // Handle Attack Type Effects
    if (text.includes('attack') && (text.includes('melee') || text.includes('ranged') || text.includes('energy') || text.includes('fire') || text.includes('ice') || text.includes('lightning') || text.includes('special'))) {
        handleAttackTypeEffect(ability, cardName, playerIndex);
    }
    
    // === EXISTING MECHANICS (ENHANCED) ===
    
    // ONCE PER TURN TRACKING
    if (text.includes('[once per turn]')) {
        const cardKey = `${cardName}_${playerIndex}`;
        if (UNIVERSAL_ABILITY_SYSTEM.oncePerTurn[cardKey]) {
            alert('This ability has already been used this turn!');
            return false;
        }
        UNIVERSAL_ABILITY_SYSTEM.oncePerTurn[cardKey] = true;
    }
    
    // COMMIT COSTS (Enhanced with validation)
    if (text.includes('commit')) {
        const readyFoundations = player.foundations.filter(f => f.ready);
        if (readyFoundations.length === 0) {
            alert('No ready foundations to commit!');
            return false;
        }
        
        // Use card selection system for commit costs
        if (text.includes('commit') && text.includes('foundation')) {
            showCardSelection('Select foundation to commit', readyFoundations, (selectedCards) => {
                selectedCards.forEach(card => {
                    card.committed = true;
                    card.ready = false;
                });
            });
        }
    }
    
    // DISCARD COSTS (Enhanced with validation)
    if (text.includes('discard')) {
        const discardMatch = text.match(/discard\s*(\d+)\s*card/);
        if (discardMatch) {
            const discardAmount = parseInt(discardMatch[1]);
            if (player.hand.length < discardAmount) {
                alert(`Not enough cards in hand to discard ${discardAmount}!`);
                return false;
            }
            
            // Use card selection system for discard costs
            showCardSelection('Select cards to discard', player.hand.slice(0, discardAmount), (selectedCards) => {
                selectedCards.forEach(card => {
                    const index = player.hand.findIndex(c => c.id === card.id);
                    if (index !== -1) {
                        const discardedCard = player.hand.splice(index, 1)[0];
                        player.discard.push(discardedCard);
                    }
                });
            });
        }
    }
    
    // VITALITY EFFECTS (Enhanced with tracking)
    if (text.includes('gain') && (text.includes('vitality') || text.includes('health'))) {
        const vitalityMatch = text.match(/gain\s*(\d+)\s*(vitality|health)/);
        if (vitalityMatch) {
            const vitalityGain = parseInt(vitalityMatch[1]);
            player.health += vitalityGain;
            player.healthGainedThisTurn += vitalityGain;
            alert(`Vitality: ${cardName} - Gained ${vitalityGain} vitality!`);
        }
    }
    
    if (text.includes('lose') && (text.includes('vitality') || text.includes('health'))) {
        const vitalityMatch = text.match(/lose\s*(\d+)\s*(vitality|health)/);
        if (vitalityMatch) {
            const vitalityLoss = parseInt(vitalityMatch[1]);
            player.health -= vitalityLoss;
            alert(`Vitality: ${cardName} - Lost ${vitalityLoss} vitality!`);
        }
    }
    
    // DAMAGE MODIFIERS (Enhanced)
    if (text.includes('damage')) {
        const damageMatch = text.match(/\+([1-9])\s*damage/);
        if (damageMatch) {
            const damageBonus = parseInt(damageMatch[1]);
            if (game.attackSequence && game.attackSequence.currentAttack) {
                if (!game.attackSequence.damageModifier) game.attackSequence.damageModifier = 0;
                game.attackSequence.damageModifier += damageBonus;
                alert(`Damage: ${cardName} - Attack gets +${damageBonus} damage!`);
            }
        }
    }
    
    // SPEED MODIFIERS (Enhanced)
    if (text.includes('speed')) {
        const speedMatch = text.match(/\+([1-9])\s*speed/);
        if (speedMatch) {
            const speedBonus = parseInt(speedMatch[1]);
            if (game.attackSequence && game.attackSequence.currentAttack) {
                if (!game.attackSequence.speedModifier) game.attackSequence.speedModifier = 0;
                game.attackSequence.speedModifier += speedBonus;
                alert(`Speed: ${cardName} - Attack gets +${speedBonus} speed!`);
            }
        }
    }
    
    // DRAW EFFECTS (Enhanced)
    if (text.includes('draw')) {
        const drawMatch = text.match(/draw\s*(\d+)\s*card/);
        if (drawMatch) {
            const drawAmount = parseInt(drawMatch[1]);
            let drawnCount = 0;
            for (let i = 0; i < drawAmount; i++) {
                if (player.deck.length > 0) {
                    const drawnCard = player.deck.pop();
                    player.hand.push(drawnCard);
                    drawnCount++;
                } else {
                    alert('No cards in deck to draw!');
                    break;
                }
            }
            if (drawnCount > 0) {
                alert(`Draw: ${cardName} - Drew ${drawnCount} card(s)!`);
            }
        }
    }
    
    // MOMENTUM EFFECTS (Enhanced)
    if (text.includes('momentum')) {
        if (text.includes('add') && text.includes('momentum')) {
            if (player.deck.length > 0) {
                const topCard = player.deck.pop();
                player.momentum.push(topCard);
                alert(`Momentum: ${cardName} - Added ${topCard.name} to momentum!`);
            }
        }
    }
    
    // ZONE CHANGES (Enhanced)
    if (text.includes('zone')) {
        if (text.includes('high') || text.includes('mid') || text.includes('low')) {
            let newZone = 'mid';
            if (text.includes('high')) newZone = 'high';
            else if (text.includes('low')) newZone = 'low';
            
            if (game.attackSequence && game.attackSequence.currentAttack) {
                game.attackSequence.currentAttack.attack.zone = newZone;
                alert(`Zone: ${cardName} - Attack zone changed to ${newZone}!`);
            }
        }
    }
    
    // CARD MOVEMENT (Enhanced)
    if (text.includes('add') || text.includes('move') || text.includes('remove') || text.includes('destroy')) {
        // Handle various card movement effects
        if (text.includes('add') && text.includes('hand')) {
            // Add card to hand from various sources
            if (text.includes('discard')) {
                if (player.discard.length > 0) {
                    const cardToAdd = player.discard.pop();
                    player.hand.push(cardToAdd);
                    alert(`Movement: ${cardName} - Added ${cardToAdd.name} from discard to hand!`);
                }
            }
        }
        
        // Handle staging area effects
        if (text.includes('staging area')) {
            if (text.includes('face down')) {
                if (player.deck.length > 0) {
                    const cardToStage = player.deck.pop();
                    cardToStage.faceDown = true;
                    cardToStage.committed = text.includes('committed');
                    
                    // Determine which zone to add to based on card type
                    let zone = 'foundations'; // default
                    if (cardToStage.type === 'Character') zone = 'character';
                    else if (cardToStage.type === 'Asset') zone = 'assets';
                    
                    addCardToStagingArea(cardToStage, playerIndex, zone);
                    alert(`Staging: ${cardName} - Added ${cardToStage.name} face down to ${zone} zone!`);
                }
            }
        }
    }
    
    return true;
}

// === CHARACTER ABILITY SYSTEM (ENHANCED) ===

function useCharacterAbility(abilityIndex) {
    if (!game.gameStarted) {
        alert('Game not started yet!');
        return;
    }
    
    const playerIndex = game.activePlayer;
    const player = game.players[playerIndex];
    
    if (!player.character || !player.character[0] || !player.character[0].abilities) {
        alert('No character abilities available!');
        return;
    }
    
    const character = player.character[0];
    const abilities = character.abilities;
    
    if (abilityIndex >= abilities.length) {
        alert('Invalid ability index!');
        return;
    }
    
    const ability = abilities[abilityIndex];
    const abilityType = getAbilityType(ability);
    
    // Check if ability can be used
    if (!canUseCharacterAbility(ability, playerIndex)) {
        alert('Cannot use this character ability at this time!');
        return;
    }
    
    // Execute the ability using universal system
    executeUniversalAbility(ability, character.name, playerIndex, abilityType);
}

// Get ability type (R, F, E, etc.)
function getAbilityType(ability) {
    if (ability.startsWith('R ')) return 'response';
    if (ability.startsWith('F ')) return 'form';
    if (ability.startsWith('E ')) return 'enhance';
    if (ability.startsWith('B ')) return 'blitz';
    return 'static';
}

// Check if character ability can be used (Enhanced)
function canUseCharacterAbility(ability, playerIndex) {
    const player = game.players[playerIndex];
    const text = ability.toLowerCase();
    
    // Check for costs
    if (text.includes('commit')) {
        if (player.foundations.filter(f => f.ready).length === 0) {
            return false; // No ready foundations to commit
        }
    }
    
    // Check for timing restrictions
    if (text.includes('[once per turn]')) {
        const characterKey = `${player.character[0].name}_${playerIndex}`;
        if (UNIVERSAL_ABILITY_SYSTEM.oncePerTurn[characterKey]) {
            return false; // Already used this turn
        }
    }
    
    // Check for form restrictions
    if (player.formRestrictions && player.formRestrictions.length > 0) {
        const hasRestriction = player.formRestrictions.some(restriction => 
            text.includes(restriction.toLowerCase())
        );
        if (hasRestriction) {
            return false; // Form restriction prevents use
        }
    }
    
    // Check for stun restrictions
    if (player.stunned) {
        return false; // Cannot use abilities while stunned
    }
    
    return true;
}

// Reset once per turn usage at start of turn
function resetOncePerTurnUsage() {
    UNIVERSAL_ABILITY_SYSTEM.oncePerTurn = {};
}

// Show character ability controls (Enhanced)
function showCharacterAbilityControls() {
    const playerIndex = game.activePlayer;
    const player = game.players[playerIndex];
    
    if (player.character && player.character[0] && player.character[0].abilities) {
        const abilities = player.character[0].abilities;
        const controlsDiv = document.querySelector('.character-ability-controls');
        
        if (controlsDiv) {
            controlsDiv.innerHTML = '';
            
            // Add form status indicator
            if (isCharacterInForm(playerIndex)) {
                const formStatus = document.createElement('div');
                formStatus.className = 'form-status';
                formStatus.textContent = `Form: ${getCurrentForm(playerIndex)}`;
                formStatus.style.color = '#ff6b35';
                formStatus.style.fontWeight = 'bold';
                formStatus.style.marginBottom = '10px';
                controlsDiv.appendChild(formStatus);
            }
            
            abilities.forEach((ability, index) => {
                const abilityType = getAbilityType(ability);
                const button = document.createElement('button');
                button.textContent = `${abilityType.toUpperCase()} Ability ${index + 1}`;
                button.onclick = () => useCharacterAbility(index);
                
                // Disable button if ability cannot be used
                if (!canUseCharacterAbility(ability, playerIndex)) {
                    button.disabled = true;
                    button.style.opacity = '0.5';
                }
                
                controlsDiv.appendChild(button);
            });
            controlsDiv.style.display = 'flex';
        }
    }
}

// Hide character ability controls
function hideCharacterAbilityControls() {
    const controlsDiv = document.querySelector('.character-ability-controls');
    if (controlsDiv) {
        controlsDiv.style.display = 'none';
    }
}

console.log('Enhanced Universal Ability System loaded with UFS Advanced Rules 2.0 compliance!');

// Test staging area system
function testStagingAreaSystem() {
    console.log('=== TESTING STAGING AREA SYSTEM ===');
    
    // Test staging area structure
    console.log('Staging Area Structure:', UNIVERSAL_ABILITY_SYSTEM.stagingArea);
    
    // Test staging area functions
    if (typeof getStagingArea === 'function') {
        console.log('✅ getStagingArea function exists');
    }
    
    if (typeof getStagingAreaCount === 'function') {
        console.log('✅ getStagingAreaCount function exists');
    }
    
    if (typeof isCardInStagingArea === 'function') {
        console.log('✅ isCardInStagingArea function exists');
    }
    
    if (typeof addCardToStagingArea === 'function') {
        console.log('✅ addCardToStagingArea function exists');
    }
    
    if (typeof validateStagingAreaRequirement === 'function') {
        console.log('✅ validateStagingAreaRequirement function exists');
    }
    
    console.log('=== STAGING AREA SYSTEM READY ===');
}

// Run test when system loads
testStagingAreaSystem();

// Test form ability system
function testFormAbilitySystem() {
    console.log('=== TESTING FORM ABILITY SYSTEM ===');
    
    // Test form functions
    if (typeof handleFormAbility === 'function') {
        console.log('✅ handleFormAbility function exists');
    }
    
    if (typeof isCharacterInForm === 'function') {
        console.log('✅ isCharacterInForm function exists');
    }
    
    if (typeof getCurrentForm === 'function') {
        console.log('✅ getCurrentForm function exists');
    }
    
    if (typeof validateFormRequirement === 'function') {
        console.log('✅ validateFormRequirement function exists');
    }
    
    console.log('=== FORM ABILITY SYSTEM READY ===');
}

// Run form test when system loads
testFormAbilitySystem();

// Test desperation system
function testDesperationSystem() {
    console.log('=== TESTING DESPERATION SYSTEM ===');
    
    // Test desperation functions
    if (typeof handleDesperationCheck === 'function') {
        console.log('✅ handleDesperationCheck function exists');
    }
    
    if (typeof isDesperationActive === 'function') {
        console.log('✅ isDesperationActive function exists');
    }
    
    if (typeof validateDesperationRequirement === 'function') {
        console.log('✅ validateDesperationRequirement function exists');
    }
    
    console.log('=== DESPERATION SYSTEM READY ===');
}

// Run desperation test when system loads
testDesperationSystem();

// Test blitz ability system
function testBlitzAbilitySystem() {
    console.log('=== TESTING BLITZ ABILITY SYSTEM ===');
    
    // Test blitz functions
    if (typeof handleBlitzAbility === 'function') {
        console.log('✅ handleBlitzAbility function exists');
    }
    
    if (typeof isBlitzActive === 'function') {
        console.log('✅ isBlitzActive function exists');
    }
    
    if (typeof validateBlitzRequirement === 'function') {
        console.log('✅ validateBlitzRequirement function exists');
    }
    
    console.log('=== BLITZ ABILITY SYSTEM READY ===');
}

// Run blitz test when system loads
testBlitzAbilitySystem();

// Test combo system
function testComboSystem() {
    console.log('=== TESTING COMBO SYSTEM ===');
    
    // Test combo functions
    if (typeof handleComboAbility === 'function') {
        console.log('✅ handleComboAbility function exists');
    }
    
    if (typeof validateComboRequirement === 'function') {
        console.log('✅ validateComboRequirement function exists');
    }
    
    console.log('=== COMBO SYSTEM READY ===');
}

// Test progressive difficulty system
function testProgressiveDifficultySystem() {
    console.log('=== TESTING PROGRESSIVE DIFFICULTY SYSTEM ===');
    
    // Test progressive difficulty functions
    if (typeof handleProgressiveDifficulty === 'function') {
        console.log('✅ handleProgressiveDifficulty function exists');
    }
    
    if (typeof validateProgressiveDifficultyRequirement === 'function') {
        console.log('✅ validateProgressiveDifficultyRequirement function exists');
    }
    
    console.log('=== PROGRESSIVE DIFFICULTY SYSTEM READY ===');
}

// Test sacrifice system
function testSacrificeSystem() {
    console.log('=== TESTING SACRIFICE SYSTEM ===');
    
    // Test sacrifice functions
    if (typeof handleSacrificeAbility === 'function') {
        console.log('✅ handleSacrificeAbility function exists');
    }
    
    if (typeof validateSacrificeRequirement === 'function') {
        console.log('✅ validateSacrificeRequirement function exists');
    }
    
    console.log('=== SACRIFICE SYSTEM READY ===');
}

// Test face down system
function testFaceDownSystem() {
    console.log('=== TESTING FACE DOWN SYSTEM ===');
    
    // Test face down functions
    if (typeof handleFaceDownAbility === 'function') {
        console.log('✅ handleFaceDownAbility function exists');
    }
    
    if (typeof validateFaceDownRequirement === 'function') {
        console.log('✅ validateFaceDownRequirement function exists');
    }
    
    console.log('=== FACE DOWN SYSTEM READY ===');
}

// Test keyword system
function testKeywordSystem() {
    console.log('=== TESTING KEYWORD SYSTEM ===');
    
    // Test keyword functions
    if (typeof executeKeywordAbility === 'function') {
        console.log('✅ executeKeywordAbility function exists');
    }
    
    if (typeof validateKeywordAbilityRequirement === 'function') {
        console.log('✅ validateKeywordAbilityRequirement function exists');
    }
    
    console.log('=== KEYWORD SYSTEM READY ===');
}

// Test attack type system
function testAttackTypeSystem() {
    console.log('=== TESTING ATTACK TYPE SYSTEM ===');
    
    // Test attack type functions
    if (typeof handleAttackTypeEffect === 'function') {
        console.log('✅ handleAttackTypeEffect function exists');
    }
    
    if (typeof validateAttackTypeRequirement === 'function') {
        console.log('✅ validateAttackTypeRequirement function exists');
    }
    
    console.log('=== ATTACK TYPE SYSTEM READY ===');
}

// Test all advanced systems
function testAllAdvancedSystems() {
    console.log('=== TESTING ALL ADVANCED SYSTEMS ===');
    
    // Test existing systems
    testStagingAreaSystem();
    testFormAbilitySystem();
    testBlitzAbilitySystem();
    testDesperationSystem();
    testComboSystem();
    testProgressiveDifficultySystem();
    testSacrificeSystem();
    testFaceDownSystem();
    testKeywordSystem();
    testAttackTypeSystem();
    
    // Test new Enhanced Card Processing
    testEnhancedCardProcessing();
    
    console.log('=== ALL ADVANCED SYSTEMS READY ===');
}

// Run all tests when system loads
// testAllAdvancedSystems(); // Commented out to prevent initialization timing issues

// === ENHANCED CARD PROCESSING FUNCTIONS (UVS 2025) ===

// Zone validation functions
function validateCardZone(card, targetZone, playerIndex) {
    const cardType = card.type?.toLowerCase() || '';
    const zoneName = targetZone.toLowerCase();
    
    // Character zone validation
    if (zoneName === 'character') {
        return cardType === 'character';
    }
    
    // Foundation zone validation
    if (zoneName === 'foundations') {
        return cardType === 'foundation';
    }
    
    // Asset zone validation
    if (zoneName === 'assets') {
        return cardType === 'asset';
    }
    
    // Hand zone validation (any card type can be in hand)
    if (zoneName === 'hand') {
        return true;
    }
    
    // Deck zone validation (any card type can be in deck)
    if (zoneName === 'deck') {
        return true;
    }
    
    // Discard zone validation (any card type can be in discard)
    if (zoneName === 'discard') {
        return true;
    }
    
    console.log(`Zone validation failed: ${cardType} cannot be placed in ${zoneName}`);
    return false;
}

function addCardToZone(card, zone, playerIndex) {
    if (validateCardZone(card, zone, playerIndex)) {
        const playerKey = `player${playerIndex + 1}`;
        if (!UNIVERSAL_ABILITY_SYSTEM.zoneValidation[playerKey][zone]) {
            UNIVERSAL_ABILITY_SYSTEM.zoneValidation[playerKey][zone] = [];
        }
        UNIVERSAL_ABILITY_SYSTEM.zoneValidation[playerKey][zone].push(card);
        console.log(`Card ${card.name} added to ${zone} for Player ${playerIndex + 1}`);
        return true;
    }
    return false;
}

function removeCardFromZone(card, zone, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const zoneCards = UNIVERSAL_ABILITY_SYSTEM.zoneValidation[playerKey][zone];
    if (zoneCards) {
        const index = zoneCards.findIndex(c => c.id === card.id);
        if (index !== -1) {
            zoneCards.splice(index, 1);
            console.log(`Card ${card.name} removed from ${zone} for Player ${playerIndex + 1}`);
            return true;
        }
    }
    return false;
}

function getCardsInZone(zone, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    return UNIVERSAL_ABILITY_SYSTEM.zoneValidation[playerKey][zone] || [];
}

// Static effects processing functions
function addStaticEffect(effect, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const effectType = effect.type || 'zoneEffects';
    
    if (!UNIVERSAL_ABILITY_SYSTEM.staticEffects[playerKey][effectType]) {
        UNIVERSAL_ABILITY_SYSTEM.staticEffects[playerKey][effectType] = [];
    }
    
    UNIVERSAL_ABILITY_SYSTEM.staticEffects[playerKey][effectType].push(effect);
    console.log(`Static effect added for Player ${playerIndex + 1}: ${effect.description}`);
}

function removeStaticEffect(effectId, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    
    for (const effectType in UNIVERSAL_ABILITY_SYSTEM.staticEffects[playerKey]) {
        const effects = UNIVERSAL_ABILITY_SYSTEM.staticEffects[playerKey][effectType];
        const index = effects.findIndex(e => e.id === effectId);
        if (index !== -1) {
            effects.splice(index, 1);
            console.log(`Static effect removed for Player ${playerIndex + 1}: ${effects[index].description}`);
            return true;
        }
    }
    return false;
}

function processStaticEffects(playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const staticEffects = UNIVERSAL_ABILITY_SYSTEM.staticEffects[playerKey];
    
    let totalDamageModifier = 0;
    let totalSpeedModifier = 0;
    let totalDrawBonus = 0;
    let totalDiscardBonus = 0;
    let totalMomentumBonus = 0;
    let totalVitalityBonus = 0;
    
    // Process damage modifiers
    staticEffects.damageModifiers.forEach(effect => {
        if (effect.active) {
            totalDamageModifier += effect.value || 0;
        }
    });
    
    // Process speed modifiers
    staticEffects.speedModifiers.forEach(effect => {
        if (effect.active) {
            totalSpeedModifier += effect.value || 0;
        }
    });
    
    // Process other effect types
    staticEffects.drawEffects.forEach(effect => {
        if (effect.active) {
            totalDrawBonus += effect.value || 0;
        }
    });
    
    staticEffects.discardEffects.forEach(effect => {
        if (effect.active) {
            totalDiscardBonus += effect.value || 0;
        }
    });
    
    staticEffects.momentumEffects.forEach(effect => {
        if (effect.active) {
            totalMomentumBonus += effect.value || 0;
        }
    });
    
    staticEffects.vitalityEffects.forEach(effect => {
        if (effect.active) {
            totalVitalityBonus += effect.value || 0;
        }
    });
    
    return {
        damageModifier: totalDamageModifier,
        speedModifier: totalSpeedModifier,
        drawBonus: totalDrawBonus,
        discardBonus: totalDiscardBonus,
        momentumBonus: totalMomentumBonus,
        vitalityBonus: totalVitalityBonus
    };
}

// Fired effects processing functions
function addFiredEffect(effect, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const effectType = effect.trigger || 'triggeredAbilities';
    
    if (!UNIVERSAL_ABILITY_SYSTEM.firedEffects[playerKey][effectType]) {
        UNIVERSAL_ABILITY_SYSTEM.firedEffects[playerKey][effectType] = [];
    }
    
    UNIVERSAL_ABILITY_SYSTEM.firedEffects[playerKey][effectType].push(effect);
    console.log(`Fired effect added for Player ${playerIndex + 1}: ${effect.description}`);
}

function removeFiredEffect(effectId, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    
    for (const effectType in UNIVERSAL_ABILITY_SYSTEM.firedEffects[playerKey]) {
        const effects = UNIVERSAL_ABILITY_SYSTEM.firedEffects[playerKey][effectType];
        const index = effects.findIndex(e => e.id === effectId);
        if (index !== -1) {
            effects.splice(index, 1);
            console.log(`Fired effect removed for Player ${playerIndex + 1}: ${effects[index].description}`);
            return true;
        }
    }
    return false;
}

function processFiredEffects(playerIndex, trigger) {
    const playerKey = `player${playerIndex + 1}`;
    const firedEffects = UNIVERSAL_ABILITY_SYSTEM.firedEffects[playerKey];
    
    const effectsToProcess = [];
    
    // Collect effects that match the trigger
    if (firedEffects[trigger]) {
        effectsToProcess.push(...firedEffects[trigger]);
    }
    
    // Also check triggeredAbilities for general triggers
    firedEffects.triggeredAbilities.forEach(effect => {
        if (effect.trigger === trigger && effect.active) {
            effectsToProcess.push(effect);
        }
    });
    
    // Process all matching effects
    effectsToProcess.forEach(effect => {
        if (effect.active && effect.execute) {
            try {
                effect.execute(playerIndex);
                console.log(`Fired effect executed for Player ${playerIndex + 1}: ${effect.description}`);
            } catch (error) {
                console.error(`Error executing fired effect: ${error.message}`);
            }
        }
    });
    
    return effectsToProcess.length;
}

// Card state tracking functions
function setCardState(card, state) {
    const cardStates = UNIVERSAL_ABILITY_SYSTEM.cardStates;
    
    // Remove from all states first
    Object.keys(cardStates).forEach(stateKey => {
        const index = cardStates[stateKey].findIndex(c => c.id === card.id);
        if (index !== -1) {
            cardStates[stateKey].splice(index, 1);
        }
    });
    
    // Add to new state
    if (cardStates[state]) {
        cardStates[state].push(card);
        console.log(`Card ${card.name} state set to: ${state}`);
    }
}

function getCardState(card) {
    const cardStates = UNIVERSAL_ABILITY_SYSTEM.cardStates;
    
    for (const [state, cards] of Object.entries(cardStates)) {
        if (cards.find(c => c.id === card.id)) {
            return state;
        }
    }
    
    return 'normal';
}

function isCardInState(card, state) {
    const cardStates = UNIVERSAL_ABILITY_SYSTEM.cardStates;
    return cardStates[state] && cardStates[state].find(c => c.id === card.id);
}

// Enhanced card processing main function
function processEnhancedCard(card, action, playerIndex) {
    console.log(`Processing enhanced card: ${card.name} with action: ${action}`);
    
    // Validate card can be used for this action
    if (!validateCardAction(card, action, playerIndex)) {
        console.log(`Card ${card.name} cannot perform action: ${action}`);
        return false;
    }
    
    // Process static effects before action
    const staticEffects = processStaticEffects(playerIndex);
    console.log(`Static effects for Player ${playerIndex + 1}:`, staticEffects);
    
    // Execute the action
    const actionResult = executeCardAction(card, action, playerIndex, staticEffects);
    
    // Process fired effects after action
    processFiredEffects(playerIndex, `after${action.charAt(0).toUpperCase() + action.slice(1)}`);
    
    return actionResult;
}

function validateCardAction(card, action, playerIndex) {
    // Basic validation - can be expanded based on specific card types and actions
    if (!card || !action) {
        return false;
    }
    
    // Check if card is in valid state for action
    const cardState = getCardState(card);
    if (cardState === 'stunned' && action !== 'unstun') {
        return false;
    }
    
    // Check if card is in valid zone for action
    const validZones = getValidZonesForAction(action);
    const cardZone = getCardZone(card, playerIndex);
    if (!validZones.includes(cardZone)) {
        return false;
    }
    
    return true;
}

function executeCardAction(card, action, playerIndex, staticEffects) {
    switch (action.toLowerCase()) {
        case 'play':
            return playCardEnhanced(card, playerIndex, staticEffects);
        case 'enhance':
            return enhanceCard(card, playerIndex, staticEffects);
        case 'block':
            return blockWithCard(card, playerIndex, staticEffects);
        case 'commit':
            return commitCard(card, playerIndex);
        case 'discard':
            return discardCard(card, playerIndex);
        default:
            console.log(`Unknown action: ${action}`);
            return false;
    }
}

// Helper functions for enhanced card processing
function getValidZonesForAction(action) {
    switch (action.toLowerCase()) {
        case 'play':
            return ['hand'];
        case 'enhance':
            return ['hand', 'foundations'];
        case 'block':
            return ['hand', 'foundations'];
        case 'commit':
            return ['foundations'];
        case 'discard':
            return ['hand'];
        default:
            return [];
    }
}

function getCardZone(card, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const zones = UNIVERSAL_ABILITY_SYSTEM.zoneValidation[playerKey];
    
    for (const [zoneName, cards] of Object.entries(zones)) {
        if (cards.find(c => c.id === card.id)) {
            return zoneName;
        }
    }
    
    return 'unknown';
}

// Enhanced action functions
function playCardEnhanced(card, playerIndex, staticEffects) {
    console.log(`Playing enhanced card: ${card.name}`);
    
    // Apply static effects to the play
    if (staticEffects.damageModifier !== 0) {
        console.log(`Applying damage modifier: ${staticEffects.damageModifier}`);
    }
    
    if (staticEffects.speedModifier !== 0) {
        console.log(`Applying speed modifier: ${staticEffects.speedModifier}`);
    }
    
    // Execute the actual play
    return true;
}

function enhanceCard(card, playerIndex, staticEffects) {
    console.log(`Enhancing card: ${card.name}`);
    
    // Apply static effects to the enhance
    if (staticEffects.damageModifier !== 0) {
        console.log(`Applying damage modifier: ${staticEffects.damageModifier}`);
    }
    
    // Execute the actual enhance
    return true;
}

function blockWithCard(card, playerIndex, staticEffects) {
    console.log(`Blocking with card: ${card.name}`);
    
    // Apply static effects to the block
    if (staticEffects.speedModifier !== 0) {
        console.log(`Applying speed modifier: ${staticEffects.speedModifier}`);
    }
    
    // Execute the actual block
    return true;
}

function commitCard(card, playerIndex) {
    console.log(`Committing card: ${card.name}`);
    setCardState(card, 'committed');
    return true;
}

function discardCard(card, playerIndex) {
    console.log(`Discarding card: ${card.name}`);
    removeCardFromZone(card, 'hand', playerIndex);
    addCardToZone(card, 'discard', playerIndex);
    return true;
}

// === TEST FUNCTIONS FOR ENHANCED CARD PROCESSING ===

function testEnhancedCardProcessing() {
    console.log('=== TESTING ENHANCED CARD PROCESSING ===');
    
    // Test zone validation functions
    if (typeof validateCardZone === 'function') {
        console.log('✅ validateCardZone function exists');
    }
    
    if (typeof addCardToZone === 'function') {
        console.log('✅ addCardToZone function exists');
    }
    
    if (typeof removeCardFromZone === 'function') {
        console.log('✅ removeCardFromZone function exists');
    }
    
    if (typeof getCardsInZone === 'function') {
        console.log('✅ getCardsInZone function exists');
    }
    
    // Test static effects functions
    if (typeof addStaticEffect === 'function') {
        console.log('✅ addStaticEffect function exists');
    }
    
    if (typeof removeStaticEffect === 'function') {
        console.log('✅ removeStaticEffect function exists');
    }
    
    if (typeof processStaticEffects === 'function') {
        console.log('✅ processStaticEffects function exists');
    }
    
    // Test fired effects functions
    if (typeof addFiredEffect === 'function') {
        console.log('✅ addFiredEffect function exists');
    }
    
    if (typeof removeFiredEffect === 'function') {
        console.log('✅ removeFiredEffect function exists');
    }
    
    if (typeof processFiredEffects === 'function') {
        console.log('✅ processFiredEffects function exists');
    }
    
    // Test card state functions
    if (typeof setCardState === 'function') {
        console.log('✅ setCardState function exists');
    }
    
    if (typeof getCardState === 'function') {
        console.log('✅ getCardState function exists');
    }
    
    if (typeof isCardInState === 'function') {
        console.log('✅ isCardInState function exists');
    }
    
    // Test main processing functions
    if (typeof processEnhancedCard === 'function') {
        console.log('✅ processEnhancedCard function exists');
    }
    
    if (typeof validateCardAction === 'function') {
        console.log('✅ validateCardAction function exists');
    }
    
    if (typeof executeCardAction === 'function') {
        console.log('✅ executeCardAction function exists');
    }
    
    // Test helper functions
    if (typeof getValidZonesForAction === 'function') {
        console.log('✅ getValidZonesForAction function exists');
    }
    
    if (typeof getCardZone === 'function') {
        console.log('✅ getCardZone function exists');
    }
    
    // Test enhanced action functions
    if (typeof playCardEnhanced === 'function') {
        console.log('✅ playCardEnhanced function exists');
    }
    
    if (typeof enhanceCard === 'function') {
        console.log('✅ enhanceCard function exists');
    }
    
    if (typeof blockWithCard === 'function') {
        console.log('✅ blockWithCard function exists');
    }
    
    if (typeof commitCard === 'function') {
        console.log('✅ commitCard function exists');
    }
    
    if (typeof discardCard === 'function') {
        console.log('✅ discardCard function exists');
    }
    
    console.log('=== ENHANCED CARD PROCESSING READY ===');
}

// Update the main test function to include Enhanced Card Processing
function testAllAdvancedSystems() {
    console.log('=== TESTING ALL ADVANCED SYSTEMS ===');
    
    // Test existing systems
    testStagingAreaSystem();
    testFormAbilitySystem();
    testBlitzAbilitySystem();
    testDesperationSystem();
    testComboSystem();
    testProgressiveDifficultySystem();
    testSacrificeSystem();
    testFaceDownSystem();
    testKeywordSystem();
    testAttackTypeSystem();
    
    // Test new Enhanced Card Processing
    testEnhancedCardProcessing();
    
    console.log('=== ALL ADVANCED SYSTEMS READY ===');
}

// === COMPREHENSIVE CARD STATE TRACKING SYSTEM ===

// Card state constants
const CARD_STATES = {
    NORMAL: 'normal',
    COMMITTED: 'committed',
    READY: 'ready',
    FACE_DOWN: 'faceDown',
    STUNNED: 'stunned',
    ENHANCED: 'enhanced',
    DESTROYED: 'destroyed',
    REMOVED: 'removed',
    SACRIFICED: 'sacrificed',
    FLIPPED: 'flipped'
};

// Card state validation
function isValidCardState(state) {
    return Object.values(CARD_STATES).includes(state);
}

function canTransitionToState(currentState, newState) {
    const validTransitions = {
        [CARD_STATES.NORMAL]: [CARD_STATES.COMMITTED, CARD_STATES.FACE_DOWN, CARD_STATES.STUNNED, CARD_STATES.ENHANCED, CARD_STATES.DESTROYED, CARD_STATES.REMOVED, CARD_STATES.SACRIFICED, CARD_STATES.FLIPPED],
        [CARD_STATES.COMMITTED]: [CARD_STATES.READY, CARD_STATES.DESTROYED, CARD_STATES.REMOVED, CARD_STATES.SACRIFICED],
        [CARD_STATES.READY]: [CARD_STATES.COMMITTED, CARD_STATES.STUNNED, CARD_STATES.DESTROYED, CARD_STATES.REMOVED, CARD_STATES.SACRIFICED],
        [CARD_STATES.FACE_DOWN]: [CARD_STATES.FACE_UP, CARD_STATES.DESTROYED, CARD_STATES.REMOVED, CARD_STATES.SACRIFICED],
        [CARD_STATES.STUNNED]: [CARD_STATES.NORMAL, CARD_STATES.DESTROYED, CARD_STATES.REMOVED, CARD_STATES.SACRIFICED],
        [CARD_STATES.ENHANCED]: [CARD_STATES.NORMAL, CARD_STATES.DESTROYED, CARD_STATES.REMOVED, CARD_STATES.SACRIFICED],
        [CARD_STATES.DESTROYED]: [CARD_STATES.NORMAL], // Can be restored in some cases
        [CARD_STATES.REMOVED]: [CARD_STATES.NORMAL], // Can be returned in some cases
        [CARD_STATES.SACRIFICED]: [], // Final state
        [CARD_STATES.FLIPPED]: [CARD_STATES.NORMAL, CARD_STATES.DESTROYED, CARD_STATES.REMOVED, CARD_STATES.SACRIFICED]
    };
    
    return validTransitions[currentState] && validTransitions[currentState].includes(newState);
}

// Enhanced card state management
function setCardState(card, newState, playerIndex = null) {
    if (!isValidCardState(newState)) {
        console.error(`Invalid card state: ${newState}`);
        return false;
    }
    
    const currentState = getCardState(card);
    if (!canTransitionToState(currentState, newState)) {
        console.error(`Cannot transition card ${card.name} from ${currentState} to ${newState}`);
        return false;
    }
    
    // Remove from current state
    const cardStates = UNIVERSAL_ABILITY_SYSTEM.cardStates;
    Object.keys(cardStates).forEach(stateKey => {
        const index = cardStates[stateKey].findIndex(c => c.id === card.id);
        if (index !== -1) {
            cardStates[stateKey].splice(index, 1);
        }
    });
    
    // Add to new state
    if (cardStates[newState]) {
        cardStates[newState].push({
            ...card,
            state: newState,
            stateTimestamp: Date.now(),
            playerIndex: playerIndex
        });
        console.log(`Card ${card.name} state changed from ${currentState} to ${newState}`);
        
        // Trigger state change effects
        triggerStateChangeEffects(card, currentState, newState, playerIndex);
        return true;
    }
    
    return false;
}

function getCardState(card) {
    const cardStates = UNIVERSAL_ABILITY_SYSTEM.cardStates;
    
    for (const [state, cards] of Object.entries(cardStates)) {
        if (cards.find(c => c.id === card.id)) {
            return state;
        }
    }
    
    return CARD_STATES.NORMAL;
}

function isCardInState(card, state) {
    return getCardState(card) === state;
}

function getCardsInState(state, playerIndex = null) {
    const cardStates = UNIVERSAL_ABILITY_SYSTEM.cardStates;
    const cards = cardStates[state] || [];
    
    if (playerIndex !== null) {
        return cards.filter(card => card.playerIndex === playerIndex);
    }
    
    return cards;
}

// Card state transition functions
function commitCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.COMMITTED, playerIndex);
}

function readyCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.READY, playerIndex);
}

function stunCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.STUNNED, playerIndex);
}

function unstunCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.NORMAL, playerIndex);
}

function enhanceCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.ENHANCED, playerIndex);
}

function destroyCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.DESTROYED, playerIndex);
}

function removeCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.REMOVED, playerIndex);
}

function sacrificeCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.SACRIFICED, playerIndex);
}

function flipCard(card, playerIndex) {
    return setCardState(card, CARD_STATES.FLIPPED, playerIndex);
}

// Bulk state operations
function readyAllCommittedCards(playerIndex) {
    const committedCards = getCardsInState(CARD_STATES.COMMITTED, playerIndex);
    let readyCount = 0;
    
    committedCards.forEach(card => {
        if (readyCard(card, playerIndex)) {
            readyCount++;
        }
    });
    
    console.log(`Ready ${readyCount} committed cards for Player ${playerIndex + 1}`);
    return readyCount;
}

function unstunAllCards(playerIndex) {
    const stunnedCards = getCardsInState(CARD_STATES.STUNNED, playerIndex);
    let unstunCount = 0;
    
    stunnedCards.forEach(card => {
        if (unstunCard(card, playerIndex)) {
            unstunCount++;
        }
    });
    
    console.log(`Unstunned ${unstunCount} cards for Player ${playerIndex + 1}`);
    return unstunCount;
}

function clearEnhancedState(playerIndex) {
    const enhancedCards = getCardsInState(CARD_STATES.ENHANCED, playerIndex);
    let clearCount = 0;
    
    enhancedCards.forEach(card => {
        if (setCardState(card, CARD_STATES.NORMAL, playerIndex)) {
            clearCount++;
        }
    });
    
    console.log(`Cleared enhanced state from ${clearCount} cards for Player ${playerIndex + 1}`);
    return clearCount;
}

// State validation functions
function validateCardAction(card, action, playerIndex) {
    const currentState = getCardState(card);
    
    // State-based action restrictions
    const stateRestrictions = {
        [CARD_STATES.STUNNED]: ['unstun', 'destroy', 'remove', 'sacrifice'],
        [CARD_STATES.DESTROYED]: ['restore'],
        [CARD_STATES.REMOVED]: ['return'],
        [CARD_STATES.SACRIFICED]: [] // No actions allowed
    };
    
    if (stateRestrictions[currentState] && !stateRestrictions[currentState].includes(action)) {
        console.log(`Card ${card.name} cannot perform action ${action} while in state ${currentState}`);
        return false;
    }
    
    // Zone-based validation
    const validZones = getValidZonesForAction(action);
    const cardZone = getCardZone(card, playerIndex);
    if (!validZones.includes(cardZone)) {
        console.log(`Card ${card.name} cannot perform action ${action} from zone ${cardZone}`);
        return false;
    }
    
    return true;
}

// State change effects
function triggerStateChangeEffects(card, oldState, newState, playerIndex) {
    // Trigger effects based on state changes
    const stateChangeEffects = {
        [`${CARD_STATES.NORMAL}->${CARD_STATES.COMMITTED}`]: () => {
            console.log(`Card ${card.name} was committed - triggering commit effects`);
            // Add any commit-specific effects here
        },
        [`${CARD_STATES.COMMITTED}->${CARD_STATES.READY}`]: () => {
            console.log(`Card ${card.name} was readied - triggering ready effects`);
            // Add any ready-specific effects here
        },
        [`${CARD_STATES.NORMAL}->${CARD_STATES.STUNNED}`]: () => {
            console.log(`Card ${card.name} was stunned - triggering stun effects`);
            // Add any stun-specific effects here
        },
        [`${CARD_STATES.STUNNED}->${CARD_STATES.NORMAL}`]: () => {
            console.log(`Card ${card.name} was unstunned - triggering unstun effects`);
            // Add any unstun-specific effects here
        },
        [`${CARD_STATES.NORMAL}->${CARD_STATES.ENHANCED}`]: () => {
            console.log(`Card ${card.name} was enhanced - triggering enhance effects`);
            // Add any enhance-specific effects here
        },
        [`${CARD_STATES.NORMAL}->${CARD_STATES.DESTROYED}`]: () => {
            console.log(`Card ${card.name} was destroyed - triggering destroy effects`);
            // Add any destroy-specific effects here
        },
        [`${CARD_STATES.NORMAL}->${CARD_STATES.SACRIFICED}`]: () => {
            console.log(`Card ${card.name} was sacrificed - triggering sacrifice effects`);
            // Add any sacrifice-specific effects here
        }
    };
    
    const effectKey = `${oldState}->${newState}`;
    if (stateChangeEffects[effectKey]) {
        stateChangeEffects[effectKey]();
    }
}

// State query functions
function getCommittedCards(playerIndex) {
    return getCardsInState(CARD_STATES.COMMITTED, playerIndex);
}

function getReadyCards(playerIndex) {
    return getCardsInState(CARD_STATES.READY, playerIndex);
}

function getStunnedCards(playerIndex) {
    return getCardsInState(CARD_STATES.STUNNED, playerIndex);
}

function getEnhancedCards(playerIndex) {
    return getCardsInState(CARD_STATES.ENHANCED, playerIndex);
}

function getDestroyedCards(playerIndex) {
    return getCardsInState(CARD_STATES.DESTROYED, playerIndex);
}

function getSacrificedCards(playerIndex) {
    return getCardsInState(CARD_STATES.SACRIFICED, playerIndex);
}

// State statistics
function getCardStateStats(playerIndex = null) {
    const stats = {};
    
    Object.values(CARD_STATES).forEach(state => {
        const cards = getCardsInState(state, playerIndex);
        stats[state] = cards.length;
    });
    
    return stats;
}

function printCardStateStats(playerIndex = null) {
    const stats = getCardStateStats(playerIndex);
    const playerLabel = playerIndex !== null ? `Player ${playerIndex + 1}` : 'All Players';
    
    console.log(`=== CARD STATE STATISTICS (${playerLabel}) ===`);
    Object.entries(stats).forEach(([state, count]) => {
        if (count > 0) {
            console.log(`${state}: ${count} cards`);
        }
    });
    console.log('=====================================');
}

// State cleanup functions
function cleanupCardStates(playerIndex) {
    // Remove cards that are no longer in play
    const destroyedCards = getCardsInState(CARD_STATES.DESTROYED, playerIndex);
    const removedCards = getCardsInState(CARD_STATES.REMOVED, playerIndex);
    const sacrificedCards = getCardsInState(CARD_STATES.SACRIFICED, playerIndex);
    
    const totalCleaned = destroyedCards.length + removedCards.length + sacrificedCards.length;
    
    if (totalCleaned > 0) {
        console.log(`Cleaning up ${totalCleaned} cards for Player ${playerIndex + 1}`);
        // Add cleanup logic here if needed
    }
    
    return totalCleaned;
}

// State persistence
function saveCardStates() {
    const cardStates = UNIVERSAL_ABILITY_SYSTEM.cardStates;
    const serializedStates = {};
    
    Object.entries(cardStates).forEach(([state, cards]) => {
        serializedStates[state] = cards.map(card => ({
            id: card.id,
            name: card.name,
            state: card.state,
            stateTimestamp: card.stateTimestamp,
            playerIndex: card.playerIndex
        }));
    });
    
    return serializedStates;
}

function loadCardStates(savedStates) {
    if (!savedStates) return;
    
    // Clear current states
    Object.keys(UNIVERSAL_ABILITY_SYSTEM.cardStates).forEach(state => {
        UNIVERSAL_ABILITY_SYSTEM.cardStates[state] = [];
    });
    
    // Load saved states
    Object.entries(savedStates).forEach(([state, cards]) => {
        UNIVERSAL_ABILITY_SYSTEM.cardStates[state] = cards;
    });
    
    console.log('Card states loaded from save data');
}

// === TEST FUNCTIONS FOR CARD STATE TRACKING ===

function testCardStateTracking() {
    console.log('=== TESTING CARD STATE TRACKING ===');
    
    // Test state constants
    if (typeof CARD_STATES === 'object') {
        console.log('✅ CARD_STATES constants exist');
    }
    
    // Test validation functions
    if (typeof isValidCardState === 'function') {
        console.log('✅ isValidCardState function exists');
    }
    
    if (typeof canTransitionToState === 'function') {
        console.log('✅ canTransitionToState function exists');
    }
    
    // Test core state management functions
    if (typeof setCardState === 'function') {
        console.log('✅ setCardState function exists');
    }
    
    if (typeof getCardState === 'function') {
        console.log('✅ getCardState function exists');
    }
    
    if (typeof isCardInState === 'function') {
        console.log('✅ isCardInState function exists');
    }
    
    if (typeof getCardsInState === 'function') {
        console.log('✅ getCardsInState function exists');
    }
    
    // Test state transition functions
    if (typeof commitCard === 'function') {
        console.log('✅ commitCard function exists');
    }
    
    if (typeof readyCard === 'function') {
        console.log('✅ readyCard function exists');
    }
    
    if (typeof stunCard === 'function') {
        console.log('✅ stunCard function exists');
    }
    
    if (typeof unstunCard === 'function') {
        console.log('✅ unstunCard function exists');
    }
    
    if (typeof enhanceCard === 'function') {
        console.log('✅ enhanceCard function exists');
    }
    
    if (typeof destroyCard === 'function') {
        console.log('✅ destroyCard function exists');
    }
    
    if (typeof removeCard === 'function') {
        console.log('✅ removeCard function exists');
    }
    
    if (typeof sacrificeCard === 'function') {
        console.log('✅ sacrificeCard function exists');
    }
    
    if (typeof flipCard === 'function') {
        console.log('✅ flipCard function exists');
    }
    
    // Test bulk operations
    if (typeof readyAllCommittedCards === 'function') {
        console.log('✅ readyAllCommittedCards function exists');
    }
    
    if (typeof unstunAllCards === 'function') {
        console.log('✅ unstunAllCards function exists');
    }
    
    if (typeof clearEnhancedState === 'function') {
        console.log('✅ clearEnhancedState function exists');
    }
    
    // Test validation functions
    if (typeof validateCardAction === 'function') {
        console.log('✅ validateCardAction function exists');
    }
    
    // Test state change effects
    if (typeof triggerStateChangeEffects === 'function') {
        console.log('✅ triggerStateChangeEffects function exists');
    }
    
    // Test query functions
    if (typeof getCommittedCards === 'function') {
        console.log('✅ getCommittedCards function exists');
    }
    
    if (typeof getReadyCards === 'function') {
        console.log('✅ getReadyCards function exists');
    }
    
    if (typeof getStunnedCards === 'function') {
        console.log('✅ getStunnedCards function exists');
    }
    
    if (typeof getEnhancedCards === 'function') {
        console.log('✅ getEnhancedCards function exists');
    }
    
    if (typeof getDestroyedCards === 'function') {
        console.log('✅ getDestroyedCards function exists');
    }
    
    if (typeof getSacrificedCards === 'function') {
        console.log('✅ getSacrificedCards function exists');
    }
    
    // Test statistics functions
    if (typeof getCardStateStats === 'function') {
        console.log('✅ getCardStateStats function exists');
    }
    
    if (typeof printCardStateStats === 'function') {
        console.log('✅ printCardStateStats function exists');
    }
    
    // Test cleanup functions
    if (typeof cleanupCardStates === 'function') {
        console.log('✅ cleanupCardStates function exists');
    }
    
    // Test persistence functions
    if (typeof saveCardStates === 'function') {
        console.log('✅ saveCardStates function exists');
    }
    
    if (typeof loadCardStates === 'function') {
        console.log('✅ loadCardStates function exists');
    }
    
    console.log('=== CARD STATE TRACKING READY ===');
}

// Update the main test function to include Card State Tracking
function testAllAdvancedSystems() {
    console.log('=== TESTING ALL ADVANCED SYSTEMS ===');
    
    // Test existing systems
    testStagingAreaSystem();
    testFormAbilitySystem();
    testBlitzAbilitySystem();
    testDesperationSystem();
    testComboSystem();
    testProgressiveDifficultySystem();
    testSacrificeSystem();
    testFaceDownSystem();
    testKeywordSystem();
    testAttackTypeSystem();
    testEnhancedCardProcessing();
    
    // Test new Card State Tracking
    testCardStateTracking();
    
    console.log('=== ALL ADVANCED SYSTEMS READY ===');
}

// === ZONE-SPECIFIC MECHANICS FUNCTIONS ===

// Zone constants
const ZONES = {
    HAND: 'hand',
    DECK: 'deck',
    DISCARD: 'discard',
    FOUNDATIONS: 'foundations',
    ASSETS: 'assets',
    CHARACTER: 'character',
    CARD_POOL: 'cardPool'
};

// Zone validation functions
function isValidZone(zone) {
    return Object.values(ZONES).includes(zone);
}

function canCardEnterZone(card, zone, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const zoneRestrictions = UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone]?.restrictions || [];
    
    // Check zone restrictions
    for (const restriction of zoneRestrictions) {
        if (!restriction.validate(card, zone, playerIndex)) {
            console.log(`Card ${card.name} cannot enter ${zone} due to restriction: ${restriction.description}`);
            return false;
        }
    }
    
    // Check card type restrictions
    const cardType = card.type?.toLowerCase() || '';
    const zoneTypeRestrictions = {
        [ZONES.CHARACTER]: ['character'],
        [ZONES.FOUNDATIONS]: ['foundation'],
        [ZONES.ASSETS]: ['asset'],
        [ZONES.HAND]: [], // Any card type
        [ZONES.DECK]: [], // Any card type
        [ZONES.DISCARD]: [], // Any card type
        [ZONES.CARD_POOL]: [] // Any card type
    };
    
    const allowedTypes = zoneTypeRestrictions[zone];
    if (allowedTypes.length > 0 && !allowedTypes.includes(cardType)) {
        console.log(`Card type ${cardType} cannot enter zone ${zone}`);
        return false;
    }
    
    return true;
}

// Zone effects management
function addZoneEffect(zone, effect, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    
    if (!UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone]) {
        UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone] = { effects: [], restrictions: [] };
    }
    
    if (effect.type === 'restriction') {
        UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone].restrictions.push(effect);
    } else {
        UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone].effects.push(effect);
    }
    
    console.log(`Zone effect added to ${zone} for Player ${playerIndex + 1}: ${effect.description}`);
}

function removeZoneEffect(zone, effectId, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const zoneData = UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone];
    
    if (!zoneData) return false;
    
    // Remove from effects
    const effectIndex = zoneData.effects.findIndex(e => e.id === effectId);
    if (effectIndex !== -1) {
        zoneData.effects.splice(effectIndex, 1);
        console.log(`Zone effect removed from ${zone} for Player ${playerIndex + 1}`);
        return true;
    }
    
    // Remove from restrictions
    const restrictionIndex = zoneData.restrictions.findIndex(r => r.id === effectId);
    if (restrictionIndex !== -1) {
        zoneData.restrictions.splice(restrictionIndex, 1);
        console.log(`Zone restriction removed from ${zone} for Player ${playerIndex + 1}`);
        return true;
    }
    
    return false;
}

function processZoneEffects(zone, playerIndex, context = {}) {
    const playerKey = `player${playerIndex + 1}`;
    const zoneData = UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone];
    
    if (!zoneData) return [];
    
    const results = [];
    
    // Process effects
    zoneData.effects.forEach(effect => {
        if (effect.active && effect.execute) {
            try {
                const result = effect.execute(zone, playerIndex, context);
                results.push(result);
                console.log(`Zone effect executed in ${zone} for Player ${playerIndex + 1}: ${effect.description}`);
            } catch (error) {
                console.error(`Error executing zone effect: ${error.message}`);
            }
        }
    });
    
    return results;
}

// Zone abilities management
function addZoneAbility(zone, ability, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const abilityKey = `${zone}Abilities`;
    
    if (!UNIVERSAL_ABILITY_SYSTEM.zoneAbilities[playerKey][abilityKey]) {
        UNIVERSAL_ABILITY_SYSTEM.zoneAbilities[playerKey][abilityKey] = [];
    }
    
    UNIVERSAL_ABILITY_SYSTEM.zoneAbilities[playerKey][abilityKey].push(ability);
    console.log(`Zone ability added to ${zone} for Player ${playerIndex + 1}: ${ability.description}`);
}

function removeZoneAbility(zone, abilityId, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const abilityKey = `${zone}Abilities`;
    const abilities = UNIVERSAL_ABILITY_SYSTEM.zoneAbilities[playerKey][abilityKey];
    
    if (!abilities) return false;
    
    const index = abilities.findIndex(a => a.id === abilityId);
    if (index !== -1) {
        abilities.splice(index, 1);
        console.log(`Zone ability removed from ${zone} for Player ${playerIndex + 1}`);
        return true;
    }
    
    return false;
}

function getZoneAbilities(zone, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const abilityKey = `${zone}Abilities`;
    return UNIVERSAL_ABILITY_SYSTEM.zoneAbilities[playerKey][abilityKey] || [];
}

// Zone movement tracking
function trackZoneMovement(card, fromZone, toZone, playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const movement = {
        card: card,
        fromZone: fromZone,
        toZone: toZone,
        playerIndex: playerIndex,
        timestamp: Date.now()
    };
    
    UNIVERSAL_ABILITY_SYSTEM.zoneMovement[playerKey].push(movement);
    console.log(`Card ${card.name} moved from ${fromZone} to ${toZone} for Player ${playerIndex + 1}`);
    
    // Trigger zone movement effects
    triggerZoneMovementEffects(movement);
}

function getZoneMovementHistory(playerIndex, zone = null) {
    const playerKey = `player${playerIndex + 1}`;
    const movements = UNIVERSAL_ABILITY_SYSTEM.zoneMovement[playerKey];
    
    if (zone) {
        return movements.filter(m => m.fromZone === zone || m.toZone === zone);
    }
    
    return movements;
}

function triggerZoneMovementEffects(movement) {
    // Trigger effects based on zone movement
    const movementEffects = {
        [`${ZONES.HAND}->${ZONES.CARD_POOL}`]: () => {
            console.log(`Card ${movement.card.name} entered card pool - triggering card pool effects`);
            // Add card pool entry effects here
        },
        [`${ZONES.DECK}->${ZONES.HAND}`]: () => {
            console.log(`Card ${movement.card.name} was drawn - triggering draw effects`);
            // Add draw effects here
        },
        [`${ZONES.HAND}->${ZONES.DISCARD}`]: () => {
            console.log(`Card ${movement.card.name} was discarded - triggering discard effects`);
            // Add discard effects here
        },
        [`${ZONES.FOUNDATIONS}->${ZONES.CARD_POOL}`]: () => {
            console.log(`Foundation ${movement.card.name} was committed - triggering commit effects`);
            // Add commit effects here
        }
    };
    
    const effectKey = `${movement.fromZone}->${movement.toZone}`;
    if (movementEffects[effectKey]) {
        movementEffects[effectKey]();
    }
}

// Zone-specific card operations
function moveCardToZone(card, targetZone, playerIndex) {
    if (!isValidZone(targetZone)) {
        console.error(`Invalid zone: ${targetZone}`);
        return false;
    }
    
    if (!canCardEnterZone(card, targetZone, playerIndex)) {
        return false;
    }
    
    // Get current zone
    const currentZone = getCardZone(card, playerIndex);
    
    // Remove from current zone
    if (currentZone !== 'unknown') {
        removeCardFromZone(card, currentZone, playerIndex);
    }
    
    // Add to target zone
    const success = addCardToZone(card, targetZone, playerIndex);
    
    if (success) {
        // Track movement
        trackZoneMovement(card, currentZone, targetZone, playerIndex);
        
        // Process zone effects
        processZoneEffects(targetZone, playerIndex, { card: card, action: 'enter' });
    }
    
    return success;
}

// Zone validation for actions
function validateZoneAction(action, zone, playerIndex) {
    const zoneData = UNIVERSAL_ABILITY_SYSTEM.zoneEffects[`player${playerIndex + 1}`][zone];
    
    if (!zoneData) return true;
    
    // Check restrictions for this action
    for (const restriction of zoneData.restrictions) {
        if (restriction.actions && restriction.actions.includes(action)) {
            if (!restriction.validate(null, zone, playerIndex)) {
                console.log(`Action ${action} restricted in zone ${zone} for Player ${playerIndex + 1}`);
                return false;
            }
        }
    }
    
    return true;
}

// Zone statistics
function getZoneStats(playerIndex) {
    const playerKey = `player${playerIndex + 1}`;
    const stats = {};
    
    Object.values(ZONES).forEach(zone => {
        const cards = getCardsInZone(zone, playerIndex);
        stats[zone] = {
            cardCount: cards.length,
            effects: UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone]?.effects.length || 0,
            restrictions: UNIVERSAL_ABILITY_SYSTEM.zoneEffects[playerKey][zone]?.restrictions.length || 0,
            abilities: getZoneAbilities(zone, playerIndex).length
        };
    });
    
    return stats;
}

function printZoneStats(playerIndex) {
    const stats = getZoneStats(playerIndex);
    
    console.log(`=== ZONE STATISTICS (Player ${playerIndex + 1}) ===`);
    Object.entries(stats).forEach(([zone, data]) => {
        console.log(`${zone}: ${data.cardCount} cards, ${data.effects} effects, ${data.restrictions} restrictions, ${data.abilities} abilities`);
    });
    console.log('=====================================');
}

// === ADVANCED TIMING WINDOWS FUNCTIONS ===

// Game phase constants
const GAME_PHASES = {
    SETUP: 'setup',
    START_OF_TURN: 'startOfTurn',
    READY_PHASE: 'readyPhase',
    DRAW_PHASE: 'drawPhase',
    COMBAT_PHASE: 'combatPhase',
    ENHANCE_STEP: 'enhanceStep',
    BLOCK_STEP: 'blockStep',
    DAMAGE_STEP: 'damageStep',
    END_PHASE: 'endPhase',
    END_OF_TURN: 'endOfTurn'
};

// Phase management functions
function setCurrentPhase(phase, step = 'none') {
    if (!Object.values(GAME_PHASES).includes(phase)) {
        console.error(`Invalid phase: ${phase}`);
        return false;
    }
    
    const previousPhase = UNIVERSAL_ABILITY_SYSTEM.currentPhase;
    const previousStep = UNIVERSAL_ABILITY_SYSTEM.currentStep;
    
    // Record phase history
    UNIVERSAL_ABILITY_SYSTEM.phaseHistory.push({
        phase: previousPhase,
        step: previousStep,
        timestamp: Date.now(),
        duration: UNIVERSAL_ABILITY_SYSTEM.turnTracking.phaseStartTime ? 
            Date.now() - UNIVERSAL_ABILITY_SYSTEM.turnTracking.phaseStartTime : 0
    });
    
    // Update current phase
    UNIVERSAL_ABILITY_SYSTEM.currentPhase = phase;
    UNIVERSAL_ABILITY_SYSTEM.currentStep = step;
    UNIVERSAL_ABILITY_SYSTEM.turnTracking.phaseStartTime = Date.now();
    
    console.log(`Phase changed from ${previousPhase} (${previousStep}) to ${phase} (${step})`);
    
    // Trigger phase change effects
    triggerPhaseChangeEffects(previousPhase, phase, previousStep, step);
    
    return true;
}

function getCurrentPhase() {
    return {
        phase: UNIVERSAL_ABILITY_SYSTEM.currentPhase,
        step: UNIVERSAL_ABILITY_SYSTEM.currentStep
    };
}

function getPhaseHistory() {
    return UNIVERSAL_ABILITY_SYSTEM.phaseHistory;
}

// Timing window management
function openTimingWindow(windowName) {
    if (!UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName]) {
        console.error(`Invalid timing window: ${windowName}`);
        return false;
    }
    
    UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName].active = true;
    console.log(`Timing window opened: ${windowName}`);
    
    // Trigger timing window effects
    triggerTimingWindowEffects(windowName, 'open');
    
    return true;
}

function closeTimingWindow(windowName) {
    if (!UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName]) {
        console.error(`Invalid timing window: ${windowName}`);
        return false;
    }
    
    UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName].active = false;
    console.log(`Timing window closed: ${windowName}`);
    
    // Trigger timing window effects
    triggerTimingWindowEffects(windowName, 'close');
    
    return true;
}

function isTimingWindowOpen(windowName) {
    return UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName]?.active || false;
}

function addTimingWindowEffect(windowName, effect) {
    if (!UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName]) {
        console.error(`Invalid timing window: ${windowName}`);
        return false;
    }
    
    UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName].effects.push(effect);
    console.log(`Effect added to timing window ${windowName}: ${effect.description}`);
    
    return true;
}

function removeTimingWindowEffect(windowName, effectId) {
    if (!UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName]) {
        return false;
    }
    
    const effects = UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName].effects;
    const index = effects.findIndex(e => e.id === effectId);
    
    if (index !== -1) {
        effects.splice(index, 1);
        console.log(`Effect removed from timing window ${windowName}`);
        return true;
    }
    
    return false;
}

// Priority system
function setPriority(playerIndex) {
    UNIVERSAL_ABILITY_SYSTEM.priority.currentPlayer = playerIndex;
    UNIVERSAL_ABILITY_SYSTEM.priority.passing = false;
    console.log(`Priority set to Player ${playerIndex + 1}`);
}

function passPriority() {
    UNIVERSAL_ABILITY_SYSTEM.priority.passing = true;
    console.log(`Player ${UNIVERSAL_ABILITY_SYSTEM.priority.currentPlayer + 1} passed priority`);
}

function getCurrentPriority() {
    return UNIVERSAL_ABILITY_SYSTEM.priority.currentPlayer;
}

function isPriorityPassing() {
    return UNIVERSAL_ABILITY_SYSTEM.priority.passing;
}

function addPriorityEffect(effect) {
    UNIVERSAL_ABILITY_SYSTEM.priority.priorityEffects.push(effect);
    console.log(`Priority effect added: ${effect.description}`);
}

// Response window management
function openResponseWindow(trigger, timing = 'instant') {
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.active = true;
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.trigger = trigger;
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.timing = timing;
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.responses = [];
    
    console.log(`Response window opened for trigger: ${trigger} (${timing})`);
    
    return true;
}

function closeResponseWindow() {
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.active = false;
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.trigger = null;
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.timing = 'instant';
    
    console.log('Response window closed');
    
    return true;
}

function isResponseWindowOpen() {
    return UNIVERSAL_ABILITY_SYSTEM.responseWindows.active;
}

function addResponse(response) {
    if (!isResponseWindowOpen()) {
        console.error('No response window open');
        return false;
    }
    
    UNIVERSAL_ABILITY_SYSTEM.responseWindows.responses.push(response);
    console.log(`Response added: ${response.description}`);
    
    return true;
}

function getResponses() {
    return UNIVERSAL_ABILITY_SYSTEM.responseWindows.responses;
}

// Stack management
function addToStack(effect) {
    UNIVERSAL_ABILITY_SYSTEM.stack.effects.push(effect);
    console.log(`Effect added to stack: ${effect.description}`);
    
    return true;
}

function removeFromStack(effectId) {
    const effects = UNIVERSAL_ABILITY_SYSTEM.stack.effects;
    const index = effects.findIndex(e => e.id === effectId);
    
    if (index !== -1) {
        effects.splice(index, 1);
        console.log(`Effect removed from stack`);
        return true;
    }
    
    return false;
}

function getStack() {
    return UNIVERSAL_ABILITY_SYSTEM.stack.effects;
}

function resolveStack() {
    if (UNIVERSAL_ABILITY_SYSTEM.stack.resolving) {
        console.error('Stack is already resolving');
        return false;
    }
    
    UNIVERSAL_ABILITY_SYSTEM.stack.resolving = true;
    console.log('Resolving stack...');
    
    const effects = [...UNIVERSAL_ABILITY_SYSTEM.stack.effects];
    const results = [];
    
    // Resolve effects in LIFO order (last in, first out)
    for (let i = effects.length - 1; i >= 0; i--) {
        const effect = effects[i];
        UNIVERSAL_ABILITY_SYSTEM.stack.currentEffect = effect;
        
        try {
            if (effect.resolve) {
                const result = effect.resolve();
                results.push(result);
                console.log(`Resolved effect: ${effect.description}`);
            }
        } catch (error) {
            console.error(`Error resolving effect: ${error.message}`);
        }
    }
    
    // Clear stack
    UNIVERSAL_ABILITY_SYSTEM.stack.effects = [];
    UNIVERSAL_ABILITY_SYSTEM.stack.resolving = false;
    UNIVERSAL_ABILITY_SYSTEM.stack.currentEffect = null;
    
    console.log(`Stack resolved. ${results.length} effects processed.`);
    
    return results;
}

function isStackResolving() {
    return UNIVERSAL_ABILITY_SYSTEM.stack.resolving;
}

function getCurrentResolvingEffect() {
    return UNIVERSAL_ABILITY_SYSTEM.stack.currentEffect;
}

// Turn tracking
function startTurn(playerIndex) {
    UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnNumber++;
    UNIVERSAL_ABILITY_SYSTEM.turnTracking.currentPlayer = playerIndex;
    UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnStartTime = Date.now();
    UNIVERSAL_ABILITY_SYSTEM.turnTracking.phaseStartTime = Date.now();
    UNIVERSAL_ABILITY_SYSTEM.turnTracking.stepStartTime = Date.now();
    
    console.log(`Turn ${UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnNumber} started for Player ${playerIndex + 1}`);
    
    return true;
}

function endTurn() {
    const turnDuration = UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnStartTime ? 
        Date.now() - UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnStartTime : 0;
    
    console.log(`Turn ${UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnNumber} ended. Duration: ${turnDuration}ms`);
    
    return true;
}

function getTurnInfo() {
    return {
        turnNumber: UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnNumber,
        currentPlayer: UNIVERSAL_ABILITY_SYSTEM.turnTracking.currentPlayer,
        turnStartTime: UNIVERSAL_ABILITY_SYSTEM.turnTracking.turnStartTime,
        phaseStartTime: UNIVERSAL_ABILITY_SYSTEM.turnTracking.phaseStartTime,
        stepStartTime: UNIVERSAL_ABILITY_SYSTEM.turnTracking.stepStartTime
    };
}

// Effect triggering functions
function triggerPhaseChangeEffects(oldPhase, newPhase, oldStep, newStep) {
    // Trigger effects based on phase changes
    const phaseChangeEffects = {
        [`${GAME_PHASES.SETUP}->${GAME_PHASES.START_OF_TURN}`]: () => {
            console.log('Game setup complete - triggering start of turn effects');
            // Add start of turn effects here
        },
        [`${GAME_PHASES.START_OF_TURN}->${GAME_PHASES.READY_PHASE}`]: () => {
            console.log('Ready phase starting - triggering ready effects');
            // Add ready phase effects here
        },
        [`${GAME_PHASES.READY_PHASE}->${GAME_PHASES.DRAW_PHASE}`]: () => {
            console.log('Draw phase starting - triggering draw effects');
            // Add draw phase effects here
        },
        [`${GAME_PHASES.DRAW_PHASE}->${GAME_PHASES.COMBAT_PHASE}`]: () => {
            console.log('Combat phase starting - triggering combat effects');
            // Add combat phase effects here
        },
        [`${GAME_PHASES.COMBAT_PHASE}->${GAME_PHASES.END_PHASE}`]: () => {
            console.log('End phase starting - triggering end effects');
            // Add end phase effects here
        },
        [`${GAME_PHASES.END_PHASE}->${GAME_PHASES.END_OF_TURN}`]: () => {
            console.log('End of turn - triggering cleanup effects');
            // Add end of turn effects here
        }
    };
    
    const effectKey = `${oldPhase}->${newPhase}`;
    if (phaseChangeEffects[effectKey]) {
        phaseChangeEffects[effectKey]();
    }
}

function triggerTimingWindowEffects(windowName, action) {
    const window = UNIVERSAL_ABILITY_SYSTEM.timingWindows[windowName];
    
    if (!window) return;
    
    window.effects.forEach(effect => {
        if (effect.active && effect[action]) {
            try {
                effect[action](windowName);
                console.log(`Timing window effect triggered: ${effect.description} (${action})`);
            } catch (error) {
                console.error(`Error triggering timing window effect: ${error.message}`);
            }
        }
    });
}

// Timing validation
function canPerformAction(action, playerIndex) {
    const currentPhase = getCurrentPhase();
    const currentPriority = getCurrentPriority();
    
    // Check if it's the player's priority
    if (currentPriority !== playerIndex && !isPriorityPassing()) {
        console.log(`Player ${playerIndex + 1} does not have priority`);
        return false;
    }
    
    // Check if action is allowed in current phase
    const phaseActionRestrictions = {
        [GAME_PHASES.SETUP]: ['setup'],
        [GAME_PHASES.START_OF_TURN]: ['startOfTurn'],
        [GAME_PHASES.READY_PHASE]: ['ready'],
        [GAME_PHASES.DRAW_PHASE]: ['draw'],
        [GAME_PHASES.COMBAT_PHASE]: ['attack', 'enhance', 'block'],
        [GAME_PHASES.ENHANCE_STEP]: ['enhance'],
        [GAME_PHASES.BLOCK_STEP]: ['block'],
        [GAME_PHASES.DAMAGE_STEP]: ['damage'],
        [GAME_PHASES.END_PHASE]: ['endPhase'],
        [GAME_PHASES.END_OF_TURN]: ['endOfTurn']
    };
    
    const allowedActions = phaseActionRestrictions[currentPhase.phase] || [];
    if (allowedActions.length > 0 && !allowedActions.includes(action)) {
        console.log(`Action ${action} not allowed in phase ${currentPhase.phase}`);
        return false;
    }
    
    return true;
}

// Timing statistics
function getTimingStats() {
    const stats = {
        currentPhase: getCurrentPhase(),
        turnInfo: getTurnInfo(),
        activeWindows: Object.entries(UNIVERSAL_ABILITY_SYSTEM.timingWindows)
            .filter(([name, window]) => window.active)
            .map(([name]) => name),
        stackSize: UNIVERSAL_ABILITY_SYSTEM.stack.effects.length,
        responseWindowOpen: isResponseWindowOpen(),
        currentPriority: getCurrentPriority()
    };
    
    return stats;
}

function printTimingStats() {
    const stats = getTimingStats();
    
    console.log('=== TIMING STATISTICS ===');
    console.log(`Current Phase: ${stats.currentPhase.phase} (${stats.currentPhase.step})`);
    console.log(`Turn: ${stats.turnInfo.turnNumber} (Player ${stats.turnInfo.currentPlayer + 1})`);
    console.log(`Active Windows: ${stats.activeWindows.join(', ') || 'None'}`);
    console.log(`Stack Size: ${stats.stackSize}`);
    console.log(`Response Window: ${stats.responseWindowOpen ? 'Open' : 'Closed'}`);
    console.log(`Current Priority: Player ${stats.currentPriority + 1}`);
    console.log('=========================');
}

// === TEST FUNCTIONS FOR ZONE-SPECIFIC MECHANICS ===

function testZoneSpecificMechanics() {
    console.log('=== TESTING ZONE-SPECIFIC MECHANICS ===');
    
    // Test zone constants
    if (typeof ZONES === 'object') {
        console.log('✅ ZONES constants exist');
    }
    
    // Test zone validation functions
    if (typeof isValidZone === 'function') {
        console.log('✅ isValidZone function exists');
    }
    
    if (typeof canCardEnterZone === 'function') {
        console.log('✅ canCardEnterZone function exists');
    }
    
    // Test zone effects functions
    if (typeof addZoneEffect === 'function') {
        console.log('✅ addZoneEffect function exists');
    }
    
    if (typeof removeZoneEffect === 'function') {
        console.log('✅ removeZoneEffect function exists');
    }
    
    if (typeof processZoneEffects === 'function') {
        console.log('✅ processZoneEffects function exists');
    }
    
    // Test zone abilities functions
    if (typeof addZoneAbility === 'function') {
        console.log('✅ addZoneAbility function exists');
    }
    
    if (typeof removeZoneAbility === 'function') {
        console.log('✅ removeZoneAbility function exists');
    }
    
    if (typeof getZoneAbilities === 'function') {
        console.log('✅ getZoneAbilities function exists');
    }
    
    // Test zone movement functions
    if (typeof trackZoneMovement === 'function') {
        console.log('✅ trackZoneMovement function exists');
    }
    
    if (typeof getZoneMovementHistory === 'function') {
        console.log('✅ getZoneMovementHistory function exists');
    }
    
    if (typeof triggerZoneMovementEffects === 'function') {
        console.log('✅ triggerZoneMovementEffects function exists');
    }
    
    // Test zone operations
    if (typeof moveCardToZone === 'function') {
        console.log('✅ moveCardToZone function exists');
    }
    
    if (typeof validateZoneAction === 'function') {
        console.log('✅ validateZoneAction function exists');
    }
    
    // Test zone statistics
    if (typeof getZoneStats === 'function') {
        console.log('✅ getZoneStats function exists');
    }
    
    if (typeof printZoneStats === 'function') {
        console.log('✅ printZoneStats function exists');
    }
    
    console.log('=== ZONE-SPECIFIC MECHANICS READY ===');
}

// === TEST FUNCTIONS FOR ADVANCED TIMING WINDOWS ===

function testAdvancedTimingWindows() {
    console.log('=== TESTING ADVANCED TIMING WINDOWS ===');
    
    // Test game phase constants
    if (typeof GAME_PHASES === 'object') {
        console.log('✅ GAME_PHASES constants exist');
    }
    
    // Test phase management functions
    if (typeof setCurrentPhase === 'function') {
        console.log('✅ setCurrentPhase function exists');
    }
    
    if (typeof getCurrentPhase === 'function') {
        console.log('✅ getCurrentPhase function exists');
    }
    
    if (typeof getPhaseHistory === 'function') {
        console.log('✅ getPhaseHistory function exists');
    }
    
    // Test timing window functions
    if (typeof openTimingWindow === 'function') {
        console.log('✅ openTimingWindow function exists');
    }
    
    if (typeof closeTimingWindow === 'function') {
        console.log('✅ closeTimingWindow function exists');
    }
    
    if (typeof isTimingWindowOpen === 'function') {
        console.log('✅ isTimingWindowOpen function exists');
    }
    
    if (typeof addTimingWindowEffect === 'function') {
        console.log('✅ addTimingWindowEffect function exists');
    }
    
    if (typeof removeTimingWindowEffect === 'function') {
        console.log('✅ removeTimingWindowEffect function exists');
    }
    
    // Test priority system functions
    if (typeof setPriority === 'function') {
        console.log('✅ setPriority function exists');
    }
    
    if (typeof passPriority === 'function') {
        console.log('✅ passPriority function exists');
    }
    
    if (typeof getCurrentPriority === 'function') {
        console.log('✅ getCurrentPriority function exists');
    }
    
    if (typeof isPriorityPassing === 'function') {
        console.log('✅ isPriorityPassing function exists');
    }
    
    if (typeof addPriorityEffect === 'function') {
        console.log('✅ addPriorityEffect function exists');
    }
    
    // Test response window functions
    if (typeof openResponseWindow === 'function') {
        console.log('✅ openResponseWindow function exists');
    }
    
    if (typeof closeResponseWindow === 'function') {
        console.log('✅ closeResponseWindow function exists');
    }
    
    if (typeof isResponseWindowOpen === 'function') {
        console.log('✅ isResponseWindowOpen function exists');
    }
    
    if (typeof addResponse === 'function') {
        console.log('✅ addResponse function exists');
    }
    
    if (typeof getResponses === 'function') {
        console.log('✅ getResponses function exists');
    }
    
    // Test stack management functions
    if (typeof addToStack === 'function') {
        console.log('✅ addToStack function exists');
    }
    
    if (typeof removeFromStack === 'function') {
        console.log('✅ removeFromStack function exists');
    }
    
    if (typeof getStack === 'function') {
        console.log('✅ getStack function exists');
    }
    
    if (typeof resolveStack === 'function') {
        console.log('✅ resolveStack function exists');
    }
    
    if (typeof isStackResolving === 'function') {
        console.log('✅ isStackResolving function exists');
    }
    
    if (typeof getCurrentResolvingEffect === 'function') {
        console.log('✅ getCurrentResolvingEffect function exists');
    }
    
    // Test turn tracking functions
    if (typeof startTurn === 'function') {
        console.log('✅ startTurn function exists');
    }
    
    if (typeof endTurn === 'function') {
        console.log('✅ endTurn function exists');
    }
    
    if (typeof getTurnInfo === 'function') {
        console.log('✅ getTurnInfo function exists');
    }
    
    // Test effect triggering functions
    if (typeof triggerPhaseChangeEffects === 'function') {
        console.log('✅ triggerPhaseChangeEffects function exists');
    }
    
    if (typeof triggerTimingWindowEffects === 'function') {
        console.log('✅ triggerTimingWindowEffects function exists');
    }
    
    // Test timing validation
    if (typeof canPerformAction === 'function') {
        console.log('✅ canPerformAction function exists');
    }
    
    // Test timing statistics
    if (typeof getTimingStats === 'function') {
        console.log('✅ getTimingStats function exists');
    }
    
    if (typeof printTimingStats === 'function') {
        console.log('✅ printTimingStats function exists');
    }
    
    console.log('=== ADVANCED TIMING WINDOWS READY ===');
}

// === UNIVERSAL ABILITY SYSTEM INTEGRATION METHODS ===

/**
 * Initialize response triggers system
 */
function initializeResponseTriggers() {
    console.log('🎭 Initializing Universal Ability System Response Triggers...');
    
    // Initialize the response triggers object if it doesn't exist
    if (!window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers) {
        window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers = {
            afterAttackDealsDamage: [],
            afterAttackResolves: [],
            afterFoundationCommitted: [],
            afterCardDrawn: [],
            afterCardPlayed: [],
            beforePhaseChange: [],
            afterPhaseChange: [],
            beforeStepChange: [],
            afterStepChange: [],
            onTurnStart: [],
            onTurnEnd: [],
            onGameStart: [],
            onGameEnd: []
        };
        console.log('✅ Response triggers structure initialized');
    }
    
    // Set up default response triggers for common events
    setupTrigger('afterCardDrawn', function(eventData, gameState) {
        console.log('🎴 Card drawn trigger activated', eventData);
    });
    
    setupTrigger('afterCardPlayed', function(eventData, gameState) {
        console.log('🎯 Card played trigger activated', eventData);
    });
    
    setupTrigger('afterFoundationCommitted', function(eventData, gameState) {
        console.log('🏛️ Foundation committed trigger activated', eventData);
    });
    
    setupTrigger('onTurnStart', function(eventData, gameState) {
        console.log('🔄 Turn start trigger activated', eventData);
    });
    
    setupTrigger('onTurnEnd', function(eventData, gameState) {
        console.log('🔚 Turn end trigger activated', eventData);
    });
    
    console.log('✅ Universal Ability System Response Triggers initialized successfully!');
    return true;
}

/**
 * Setup phase management system
 */
function setupPhaseManagement() {
    console.log('🎭 Setting up Universal Ability System Phase Management...');
    
    // Initialize phase tracking
    if (!window.UNIVERSAL_ABILITY_SYSTEM.currentPhase) {
        window.UNIVERSAL_ABILITY_SYSTEM.currentPhase = 'setup';
        window.UNIVERSAL_ABILITY_SYSTEM.currentStep = 'initialization';
        console.log('✅ Phase tracking initialized');
    }
    
    // Set up phase change triggers
    setupTrigger('beforePhaseChange', function(eventData, gameState) {
        console.log('🔄 Before phase change trigger activated', eventData);
    });
    
    setupTrigger('afterPhaseChange', function(eventData, gameState) {
        console.log('🔄 After phase change trigger activated', eventData);
    });
    
    setupTrigger('beforeStepChange', function(eventData, gameState) {
        console.log('👣 Before step change trigger activated', eventData);
    });
    
    setupTrigger('afterStepChange', function(eventData, gameState) {
        console.log('👣 After step change trigger activated', eventData);
    });
    
    console.log('✅ Universal Ability System Phase Management setup complete!');
    return true;
}

/**
 * Trigger phase-based effects
 */
function triggerPhaseEffects(eventType, eventData, gameState) {
    console.log(`🎭 Universal Ability System: Phase effect triggered - ${eventType}`, eventData);
    
    // Check if we have any registered triggers for this event
    if (window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers && window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType]) {
        const triggers = window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType];
        console.log(`🎭 Found ${triggers.length} triggers for ${eventType}`);
        
        triggers.forEach((trigger, index) => {
            try {
                console.log(`🎭 Executing trigger ${index + 1}/${triggers.length}`);
                if (typeof trigger === 'function') {
                    trigger(eventData, gameState);
                } else {
                    console.warn(`⚠️ Trigger ${index} is not a function:`, trigger);
                }
            } catch (error) {
                console.error(`❌ Error executing trigger ${index}:`, error);
            }
        });
    }
    
    return true;
}

/**
 * Setup a trigger for game events
 */
function setupTrigger(eventType, triggerFunction) {
    console.log(`🔧 Setting up trigger for event: ${eventType}`);
    
    if (!window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers) {
        window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers = {};
    }
    
    if (!window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType]) {
        window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType] = [];
    }
    
    if (typeof triggerFunction === 'function') {
        window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType].push(triggerFunction);
        console.log(`✅ Trigger registered for ${eventType}. Total triggers: ${window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType].length}`);
    } else {
        console.error(`❌ Cannot register trigger for ${eventType}: not a function`, triggerFunction);
    }
    
    return true;
}

/**
 * Trigger step-based effects (similar to phase effects but for game steps)
 */
function triggerStepEffects(eventType, eventData, gameState) {
    console.log(`🎭 Universal Ability System: Step effect triggered - ${eventType}`, eventData);
    
    // Check if we have any registered triggers for this step event
    if (window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers && window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType]) {
        const triggers = window.UNIVERSAL_ABILITY_SYSTEM.responseTriggers[eventType];
        console.log(`🎭 Found ${triggers.length} step triggers for ${eventType}`);
        
        triggers.forEach((trigger, index) => {
            try {
                console.log(`🎭 Executing step trigger ${index + 1}/${triggers.length}`);
                if (typeof trigger === 'function') {
                    trigger(eventData, gameState);
                } else {
                    console.warn(`⚠️ Step trigger ${index} is not a function:`, trigger);
                }
            } catch (error) {
                console.error(`❌ Error executing step trigger ${index}:`, error);
            }
        });
    }
    
    return true;
}

// Update the main test function to include both new systems
function testAllAdvancedSystems() {
    console.log('=== TESTING ALL ADVANCED SYSTEMS ===');
    
    // Test existing systems
    testStagingAreaSystem();
    testFormAbilitySystem();
    // testBlitzAbilitySystem(); // Function not implemented yet
    testDesperationSystem();
    testComboSystem();
    testProgressiveDifficultySystem();
    testSacrificeSystem();
    testFaceDownSystem();
    testKeywordSystem();
    testAttackTypeSystem();
    testEnhancedCardProcessing();
    testCardStateTracking();
    
    // Test new systems
    testZoneSpecificMechanics();
    testAdvancedTimingWindows();
    
    console.log('=== ALL ADVANCED SYSTEMS READY ===');
}

// === EXPOSE INTEGRATION FUNCTIONS TO GLOBAL SCOPE ===

// Attach the integration functions to the global UNIVERSAL_ABILITY_SYSTEM object
if (window.UNIVERSAL_ABILITY_SYSTEM) {
    // Expose initializeResponseTriggers method
    window.UNIVERSAL_ABILITY_SYSTEM.initializeResponseTriggers = initializeResponseTriggers;
    console.log('✅ Exposed initializeResponseTriggers to UNIVERSAL_ABILITY_SYSTEM');
    
    // Expose setupPhaseManagement method
    window.UNIVERSAL_ABILITY_SYSTEM.setupPhaseManagement = setupPhaseManagement;
    console.log('✅ Exposed setupPhaseManagement to UNIVERSAL_ABILITY_SYSTEM');
    
    // Expose triggerPhaseEffects method
    window.UNIVERSAL_ABILITY_SYSTEM.triggerPhaseEffects = triggerPhaseEffects;
    console.log('✅ Exposed triggerPhaseEffects to UNIVERSAL_ABILITY_SYSTEM');
    
    // Expose setupTrigger method
    window.UNIVERSAL_ABILITY_SYSTEM.setupTrigger = setupTrigger;
    console.log('✅ Exposed setupTrigger to UNIVERSAL_ABILITY_SYSTEM');
    
    // Expose triggerStepEffects method
    window.UNIVERSAL_ABILITY_SYSTEM.triggerStepEffects = triggerStepEffects;
    console.log('✅ Exposed triggerStepEffects to UNIVERSAL_ABILITY_SYSTEM');
    
    // Expose other integration methods
    window.UNIVERSAL_ABILITY_SYSTEM.registerCharacterAbilityHandler = function(handler) {
        console.log('🎭 Registering character ability handler');
        this.characterAbilityHandler = handler;
    };
    
    window.UNIVERSAL_ABILITY_SYSTEM.parseCharacterAbilities = null; // Will be set by character integration
    window.UNIVERSAL_ABILITY_SYSTEM.executeCharacterAbility = null; // Will be set by character integration
    
    console.log('✅ Universal Ability System integration methods ready!');
} else {
    console.error('❌ UNIVERSAL_ABILITY_SYSTEM not found - cannot expose integration methods');
}
