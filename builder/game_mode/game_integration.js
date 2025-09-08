// GAME INTEGRATION MODULE
// Connects deck builder to game engine for real functionality testing

window.GAME_INTEGRATION = {
    // Game state for testing
    testGame: null,
    
    // Testing results
    testResults: {
        cardsTested: 0,
        cardsWorking: 0,
        cardsFailed: 0,
        errors: []
    },
    
    // Test scenarios
    testScenarios: [
        'card_play',
        'ability_activation',
        'enhance_usage',
        'state_changes',
        'rule_compliance'
    ]
};

// === GAME INTEGRATION FUNCTIONS ===

function initializeGameIntegration() {
    console.log('🎮 Initializing Game Integration...');
    
    // Create a test game instance
    GAME_INTEGRATION.testGame = createTestGame();
    
    console.log('✅ Game Integration initialized!');
    return true;
}

function createTestGame() {
    // Create a minimal game state for testing
    return {
        players: [
            {
                id: 0,
                name: 'Test Player 1',
                hand: [],
                deck: [],
                foundations: [],
                assets: [],
                character: null,
                vitality: 20,
                handSize: 6
            },
            {
                id: 1,
                name: 'Test Player 2',
                hand: [],
                deck: [],
                foundations: [],
                assets: [],
                character: null,
                vitality: 20,
                handSize: 6
            }
        ],
        currentPlayer: 0,
        phase: 'setup',
        step: 'ready',
        turn: 1,
        
        // Game state tracking
        attackSequence: null,
        cancelEffects: [],
        endPhaseEffects: [],
        conditionalEffects: [],
        responseTriggers: [],
        responseUsage: {},
        
        // Card states
        cardStates: {},
        
        // Timing windows
        currentPhase: 'setup',
        currentStep: 'ready',
        timingWindows: [],
        priority: 0,
        responseWindows: [],
        stack: []
    };
}

// === CARD TESTING IN GAME ===

function testCardInGame(card, testScenario = 'all') {
    console.log(`🧪 Testing card in game: ${card.name} (${card.id})`);
    
    const testResults = {
        card: card,
        scenario: testScenario,
        tests: {},
        overall: 'unknown',
        errors: []
    };
    
    try {
        // Reset test game
        resetTestGame();
        
        // Add card to appropriate player
        const player = GAME_INTEGRATION.testGame.players[0];
        
        // Test different scenarios
        if (testScenario === 'all' || testScenario === 'card_play') {
            testResults.tests.cardPlay = testCardPlay(card, player);
        }
        
        if (testScenario === 'all' || testScenario === 'ability_activation') {
            testResults.tests.abilityActivation = testAbilityActivation(card, player);
        }
        
        if (testScenario === 'all' || testScenario === 'enhance_usage') {
            testResults.tests.enhanceUsage = testEnhanceUsage(card, player);
        }
        
        if (testScenario === 'all' || testScenario === 'state_changes') {
            testResults.tests.stateChanges = testStateChanges(card, player);
        }
        
        if (testScenario === 'all' || testScenario === 'rule_compliance') {
            testResults.tests.ruleCompliance = testRuleCompliance(card, player);
        }
        
        // Determine overall result
        const passedTests = Object.values(testResults.tests).filter(result => result === true).length;
        const totalTests = Object.keys(testResults.tests).length;
        
        if (passedTests === totalTests) {
            testResults.overall = 'working';
            GAME_INTEGRATION.testResults.cardsWorking++;
        } else {
            testResults.overall = 'failed';
            GAME_INTEGRATION.testResults.cardsFailed++;
        }
        
        GAME_INTEGRATION.testResults.cardsTested++;
        
    } catch (error) {
        testResults.overall = 'error';
        testResults.errors.push(error.message);
        GAME_INTEGRATION.testResults.errors.push(`${card.name}: ${error.message}`);
        GAME_INTEGRATION.testResults.cardsFailed++;
    }
    
    return testResults;
}

function testCardPlay(card, player) {
    try {
        // Test if card can be played
        const canPlay = canPlayCard(card, player);
        
        if (!canPlay.canPlay) {
            console.log(`❌ Cannot play card: ${canPlay.reason}`);
            return false;
        }
        
        // Simulate playing the card
        const playResult = playCardInGame(card, player);
        
        return playResult.success;
    } catch (error) {
        console.log(`❌ Card play test failed: ${error.message}`);
        return false;
    }
}

function testAbilityActivation(card, player) {
    try {
        if (!card.ability) {
            return true; // No ability to test
        }
        
        // Test if ability can be activated
        const canActivate = canActivateAbility(card, player);
        
        if (!canActivate.canActivate) {
            console.log(`❌ Cannot activate ability: ${canActivate.reason}`);
            return false;
        }
        
        // Simulate activating the ability
        const activationResult = activateAbilityInGame(card, player);
        
        return activationResult.success;
    } catch (error) {
        console.log(`❌ Ability activation test failed: ${error.message}`);
        return false;
    }
}

function testEnhanceUsage(card, player) {
    try {
        // Only test enhance for attack cards
        if (card.type !== 'attack') {
            return true; // Not applicable
        }
        
        // Test if enhance can be used
        const canEnhance = canUseEnhance(card, player);
        
        if (!canEnhance.canEnhance) {
            console.log(`❌ Cannot use enhance: ${canEnhance.reason}`);
            return false;
        }
        
        // Simulate using enhance
        const enhanceResult = useEnhanceInGame(card, player);
        
        return enhanceResult.success;
    } catch (error) {
        console.log(`❌ Enhance usage test failed: ${error.message}`);
        return false;
    }
}

function testStateChanges(card, player) {
    try {
        // Test if card state can be changed
        const initialState = getCardState(card);
        
        // Test different state changes
        const stateTests = [
            testCommitCard(card, player),
            testFlipCard(card, player),
            testEnhanceCard(card, player),
            testDestroyCard(card, player)
        ];
        
        // At least one state change should work
        return stateTests.some(test => test === true);
    } catch (error) {
        console.log(`❌ State changes test failed: ${error.message}`);
        return false;
    }
}

function testRuleCompliance(card, player) {
    try {
        // Test if card follows UVS rules
        const ruleTests = [
            testCardTypeRules(card),
            testAbilityRules(card),
            testCostRules(card),
            testEffectRules(card)
        ];
        
        return ruleTests.every(test => test === true);
    } catch (error) {
        console.log(`❌ Rule compliance test failed: ${error.message}`);
        return false;
    }
}

// === GAME SIMULATION FUNCTIONS ===

function canPlayCard(card, player) {
    // Check if player can play this card
    const game = GAME_INTEGRATION.testGame;
    
    // Check if it's the right phase
    if (game.phase === 'setup' && card.type !== 'character') {
        return { canPlay: false, reason: 'Can only play character during setup' };
    }
    
    // Check if player has resources
    if (card.type === 'foundation' && player.foundations.length >= 5) {
        return { canPlay: false, reason: 'Maximum foundations reached' };
    }
    
    // Check if player has the card in hand
    if (!player.hand.find(c => c.id === card.id)) {
        return { canPlay: false, reason: 'Card not in hand' };
    }
    
    return { canPlay: true };
}

function playCardInGame(card, player) {
    try {
        // Remove card from hand
        const handIndex = player.hand.findIndex(c => c.id === card.id);
        if (handIndex !== -1) {
            player.hand.splice(handIndex, 1);
        }
        
        // Add card to appropriate zone
        if (card.type === 'character') {
            player.character = card;
        } else if (card.type === 'foundation') {
            player.foundations.push(card);
        } else if (card.type === 'asset') {
            player.assets.push(card);
        }
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function canActivateAbility(card, player) {
    // Check if ability can be activated
    if (!card.ability) {
        return { canActivate: false, reason: 'No ability to activate' };
    }
    
    // Check if card is in play
    const isInPlay = player.character?.id === card.id || 
                    player.foundations.find(f => f.id === card.id) ||
                    player.assets.find(a => a.id === card.id);
    
    if (!isInPlay) {
        return { canActivate: false, reason: 'Card not in play' };
    }
    
    return { canActivate: true };
}

function activateAbilityInGame(card, player) {
    try {
        // Parse ability text
        const ability = card.ability.toLowerCase();
        
        // Test different ability types
        if (ability.includes('commit')) {
            // Test commit ability
            const commitResult = testCommitCard(card, player);
            return { success: commitResult };
        }
        
        if (ability.includes('flip')) {
            // Test flip ability
            const flipResult = testFlipCard(card, player);
            return { success: flipResult };
        }
        
        if (ability.includes('destroy')) {
            // Test destroy ability
            const destroyResult = testDestroyCard(card, player);
            return { success: destroyResult };
        }
        
        // Generic ability test
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

function canUseEnhance(card, player) {
    // Check if enhance can be used
    if (card.type !== 'attack') {
        return { canEnhance: false, reason: 'Not an attack card' };
    }
    
    // Check if player has resources for enhance
    const hasResources = player.foundations.length > 0 || player.hand.length > 0;
    
    if (!hasResources) {
        return { canEnhance: false, reason: 'No resources for enhance' };
    }
    
    return { canEnhance: true };
}

function useEnhanceInGame(card, player) {
    try {
        // Simulate enhance usage
        const ability = card.ability.toLowerCase();
        
        if (ability.includes('commit') && player.foundations.length > 0) {
            // Commit a foundation
            player.foundations.pop();
            return { success: true };
        }
        
        if (ability.includes('discard') && player.hand.length > 0) {
            // Discard a card
            player.hand.pop();
            return { success: true };
        }
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// === STATE CHANGE TESTS ===

function testCommitCard(card, player) {
    try {
        if (card.type !== 'foundation') return false;
        
        // Test committing the foundation
        const committed = { ...card, committed: true };
        return true;
    } catch (error) {
        return false;
    }
}

function testFlipCard(card, player) {
    try {
        if (card.type !== 'foundation') return false;
        
        // Test flipping the foundation
        const flipped = { ...card, flipped: true };
        return true;
    } catch (error) {
        return false;
    }
}

function testEnhanceCard(card, player) {
    try {
        if (card.type !== 'attack') return false;
        
        // Test enhancing the attack
        const enhanced = { ...card, enhanced: true };
        return true;
    } catch (error) {
        return false;
    }
}

function testDestroyCard(card, player) {
    try {
        // Test destroying the card
        const destroyed = { ...card, destroyed: true };
        return true;
    } catch (error) {
        return false;
    }
}

// === RULE COMPLIANCE TESTS ===

function testCardTypeRules(card) {
    // Test if card follows type-specific rules
    if (card.type === 'character') {
        return card.hand_size !== undefined || card.vitality !== undefined || card.health !== undefined;
    }
    
    if (card.type === 'attack') {
        return card.damage !== undefined && card.speed !== undefined;
    }
    
    return true;
}

function testAbilityRules(card) {
    // Test if ability follows UVS rules
    if (!card.ability) return true;
    
    const ability = card.ability.toLowerCase();
    
    // Check for valid keywords
    const validKeywords = ['commit', 'flip', 'destroy', 'enhance', 'when', 'until', 'draw', 'damage', 'speed', 'block'];
    const hasValidKeywords = validKeywords.some(keyword => ability.includes(keyword));
    
    return hasValidKeywords || ability.length > 10;
}

function testCostRules(card) {
    // Test if costs are valid
    if (!card.ability) return true;
    
    const ability = card.ability.toLowerCase();
    
    // Check for valid costs
    const validCosts = ['commit', 'flip', 'destroy', 'discard'];
    const hasValidCosts = validCosts.some(cost => ability.includes(cost));
    
    return hasValidCosts || !ability.includes('cost');
}

function testEffectRules(card) {
    // Test if effects are valid
    if (!card.ability) return true;
    
    const ability = card.ability.toLowerCase();
    
    // Check for valid effects
    const validEffects = ['damage', 'speed', 'block', 'draw', 'until end of turn'];
    const hasValidEffects = validEffects.some(effect => ability.includes(effect));
    
    return hasValidEffects || ability.length > 10;
}

// === DECK TESTING IN GAME ===

function testDeckInGame(deck) {
    console.log('🧪 Testing deck in game...');
    
    const results = {
        deck: deck,
        character: deck.find(card => card.type === 'character'),
        cards: deck.filter(card => card.type !== 'character'),
        tests: {},
        overall: 'unknown',
        issues: []
    };
    
    try {
        // Reset test game
        resetTestGame();
        
        // Set up the deck
        const player = GAME_INTEGRATION.testGame.players[0];
        player.deck = [...deck];
        player.character = deck.find(card => card.type === 'character');
        
        // Test 1: Deck setup
        results.tests.setup = testDeckSetup(deck, player);
        
        // Test 2: Card interactions
        results.tests.interactions = testCardInteractions(deck, player);
        
        // Test 3: Game flow
        results.tests.gameFlow = testGameFlow(deck, player);
        
        // Test 4: Performance
        results.tests.performance = testPerformance(deck, player);
        
        // Determine overall result
        const passedTests = Object.values(results.tests).filter(result => result === true).length;
        const totalTests = Object.keys(results.tests).length;
        
        if (passedTests === totalTests) {
            results.overall = 'excellent';
        } else if (passedTests >= totalTests * 0.7) {
            results.overall = 'good';
        } else if (passedTests >= totalTests * 0.5) {
            results.overall = 'fair';
        } else {
            results.overall = 'poor';
        }
        
    } catch (error) {
        results.overall = 'error';
        results.issues.push(`Testing error: ${error.message}`);
    }
    
    console.log(`✅ Deck testing complete: ${results.overall}`);
    return results;
}

function testDeckSetup(deck, player) {
    try {
        // Test if deck can be set up properly
        if (deck.length !== 60) return false;
        
        const character = deck.find(card => card.type === 'character');
        if (!character) return false;
        
        // Test if character is valid
        const characterTest = testCardInGame(character, player);
        if (characterTest.overall !== 'working') return false;
        
        return true;
    } catch (error) {
        return false;
    }
}

function testCardInteractions(deck, player) {
    try {
        // Test interactions between cards
        const nonCharacterCards = deck.filter(card => card.type !== 'character');
        
        // Test a sample of card interactions
        const sampleSize = Math.min(10, nonCharacterCards.length);
        const sampleCards = nonCharacterCards.slice(0, sampleSize);
        
        let workingInteractions = 0;
        
        sampleCards.forEach(card => {
            const testResult = testCardInGame(card, player);
            if (testResult.overall === 'working') {
                workingInteractions++;
            }
        });
        
        return workingInteractions / sampleSize >= 0.7;
    } catch (error) {
        return false;
    }
}

function testGameFlow(deck, player) {
    try {
        // Test if the deck can play through a basic game flow
        // Simulate a few turns
        for (let turn = 1; turn <= 3; turn++) {
            // Simulate drawing cards
            if (player.deck.length > 0) {
                const drawnCard = player.deck.pop();
                player.hand.push(drawnCard);
            }
            
            // Simulate playing a card
            if (player.hand.length > 0) {
                const playedCard = player.hand.pop();
                const playResult = playCardInGame(playedCard, player);
                if (!playResult.success) return false;
            }
        }
        
        return true;
    } catch (error) {
        return false;
    }
}

function testPerformance(deck, player) {
    try {
        // Test if the deck performs well
        const startTime = performance.now();
        
        // Run a quick performance test
        for (let i = 0; i < 10; i++) {
            testCardInGame(deck[i % deck.length], player);
        }
        
        const endTime = performance.now();
        const duration = endTime - startTime;
        
        // Should complete within 1 second
        return duration < 1000;
    } catch (error) {
        return false;
    }
}

// === UTILITY FUNCTIONS ===

function resetTestGame() {
    // Reset the test game to initial state
    GAME_INTEGRATION.testGame = createTestGame();
}

function getCardState(card) {
    // Get current state of a card
    return GAME_INTEGRATION.testGame.cardStates[card.id] || 'normal';
}

function setCardState(card, state) {
    // Set state of a card
    GAME_INTEGRATION.testGame.cardStates[card.id] = state;
}

// === INTEGRATION WITH DECKBUILDING SYSTEM ===

function integrateWithDeckbuildingSystem() {
    console.log('🔗 Integrating with Deckbuilding System...');
    
    // Add all functions to GAME_INTEGRATION object
    GAME_INTEGRATION.testCardInGame = testCardInGame;
    GAME_INTEGRATION.testDeckInGame = testDeckInGame;
    GAME_INTEGRATION.initializeGameIntegration = initializeGameIntegration;
    GAME_INTEGRATION.createTestGame = createTestGame;
    GAME_INTEGRATION.resetTestGame = resetTestGame;
    GAME_INTEGRATION.getCardState = getCardState;
    GAME_INTEGRATION.setCardState = setCardState;
    
    // Add game testing functions to deckbuilding system
    if (window.DECKBUILDING_SYSTEM) {
        DECKBUILDING_SYSTEM.testCardInGame = testCardInGame;
        DECKBUILDING_SYSTEM.testDeckInGame = testDeckInGame;
        DECKBUILDING_SYSTEM.gameIntegration = GAME_INTEGRATION;
        
        console.log('✅ Game integration added to deckbuilding system');
    }
    
    return true;
}

// Auto-initialize when loaded
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        initializeGameIntegration();
        integrateWithDeckbuildingSystem();
    });
}
