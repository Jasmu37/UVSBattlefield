// UVS Game Engine - Core Logic
// Based on UniVersus CCG Rules Reference Document
// INTEGRATED WITH UNIVERSAL ABILITY SYSTEM

class UVSGameEngine {
    constructor() {
        this.gameState = {
            activePlayer: 0,
            turn: 1,
            phase: 'mulligan', // mulligan, ready, combat, end
            step: 'ready', // ready, review, draw, enhance, attack, block, resolve
            gameStarted: false,
            players: [],
            // Add advanced game state tracking
            attackSequence: null,
            cancelEffects: [],
            endPhaseEffects: [],
            conditionalEffects: [],
            responseTriggers: [],
            responseUsage: {},
            cardStates: {},
            timingWindows: [],
            priority: 0,
            responseWindows: [],
            stack: [],
            // Add mulligan tracking
            mulliganDecisions: [null, null], // Track each player's mulligan decision
            mulliganPhase: false, // Whether we're in mulligan phase
            coinFlipWinner: null, // Who won the coin flip
            // === TURN AND PHASE MANAGEMENT ===
            turnPhase: {
                currentPhase: 'ready', // ready, combat, end
                currentStep: 'ready', // ready, review, draw, enhance, attack, block, resolve
                phaseCompleted: false,
                stepCompleted: false,
                priorityPlayer: 0, // Who has priority
                responseWindow: false,
                canPassPriority: false,
                phaseActions: [], // Actions taken this phase
                stepActions: [], // Actions taken this step
                legalActions: [], // What actions are currently legal
                phaseEffects: [], // Effects that trigger during this phase
                stepEffects: [] // Effects that trigger during this step
            },
            // === GAME FLOW CONTROL ===
            gameFlow: {
                turnOrder: [0, 1], // Player turn order
                currentTurnPlayer: 0, // Who's turn it is
                turnNumber: 1,
                phaseNumber: 1,
                stepNumber: 1,
                canAdvancePhase: false,
                canAdvanceStep: false,
                phaseRequirements: {}, // What must be done to advance
                stepRequirements: {}, // What must be done to advance
                autoAdvance: false, // Whether phases auto-advance
                manualControl: true // Whether player controls advancement
            }
        };
        this.players = [];
        this.cardDatabase = {};
        this.init();
    }

    init() {
        // Initialize players
        this.players = [
            new UVSPlayer(0, "Player 1"),
            new UVSPlayer(1, "Player 2")
        ];
        this.gameState.players = this.players;
        // Card database will be loaded on-demand when needed
        
        // Initialize turn and phase manager
        this.initializeTurnPhaseManager();
        
        // Initialize character ability integration
        this.initializeCharacterAbilities();
        
        // Initialize generalized card ability system
        this.initializeGeneralizedCardAbilities();
        
        // Initialize universal ability system if available
        if (typeof initializeAdvancedGameState === 'function') {
            console.log('🎮 Initializing Universal Ability System in Game Engine...');
            window.game = this; // Bridge to universal system
            initializeAdvancedGameState();
            console.log('✅ Universal Ability System initialized in Game Engine!');
        }
    }

    // NEW METHOD: Extract all card IDs from both decks
    extractCardIdsFromDecks(player1Deck, player2Deck) {
        console.log('🔍 Extracting card IDs from both decks...');
        
        // Handle API response wrapper - extract the actual deck data
        const deck1 = player1Deck.deck || player1Deck;
        const deck2 = player2Deck.deck || player2Deck;
        
        console.log('🔍 DEBUG: Extracted deck 1 structure:', deck1);
        console.log('🔍 DEBUG: Extracted deck 2 structure:', deck2);
        
        const cardIds = new Set(); // Use Set to avoid duplicates
        
        // Helper function to extract IDs from a deck section
        const extractFromSection = (section, sectionName, deckName) => {
            console.log(`   📋 Processing ${deckName} ${sectionName}: ${section?.length || 0} items`);
            if (section && Array.isArray(section)) {
                console.log(`   🔍 DEBUG: First few items in ${deckName} ${sectionName}:`, section.slice(0, 2));
                section.forEach((item, index) => {
                    if (typeof item === 'string' || typeof item === 'number') {
                        console.log(`     ✅ Found ID (string/number): ${item}`);
                        cardIds.add(item.toString());
                    } else if (item && item.id) {
                        console.log(`     ✅ Found ID (object.id): ${item.id}`);
                        cardIds.add(item.id.toString());
                    } else if (item && item.card_id) {
                        console.log(`     ✅ Found ID (object.card_id): ${item.card_id}`);
                        cardIds.add(item.card_id.toString());
                    } else {
                        console.log(`     ❌ No ID found in item ${index}:`, item);
                    }
                });
            } else {
                console.log(`   ❌ Section ${deckName} ${sectionName} is not an array or is null/undefined`);
            }
        };
        
        // COMPLETE: Extract ALL CARD TYPES for full deck functionality
        console.log('🎯 Player 1 deck (ALL CARD TYPES):');
        extractFromSection(deck1.character, 'character', 'P1');
        extractFromSection(deck1.foundations, 'foundations', 'P1');
        extractFromSection(deck1.attacks, 'attacks', 'P1');
        extractFromSection(deck1.actions, 'actions', 'P1');
        extractFromSection(deck1.assets, 'assets', 'P1');
        
        console.log('🎯 Player 2 deck (ALL CARD TYPES):');
        extractFromSection(deck2.character, 'character', 'P2');
        extractFromSection(deck2.foundations, 'foundations', 'P2');
        extractFromSection(deck2.attacks, 'attacks', 'P2');
        extractFromSection(deck2.actions, 'actions', 'P2');
        extractFromSection(deck2.assets, 'assets', 'P2');
        
        const uniqueCardIds = Array.from(cardIds);
        console.log(`✅ Extracted ${uniqueCardIds.length} unique card IDs from both decks combined`);
        console.log(`📊 Estimated: ~60-80 cards per deck = ~120-160 total, deduplicated to ${uniqueCardIds.length} unique cards`);
        console.log('🎯 Card IDs needed:', uniqueCardIds.slice(0, 10), uniqueCardIds.length > 10 ? `... and ${uniqueCardIds.length - 10} more` : '');
        
        return uniqueCardIds;
    }

    // NEW METHOD: Load only the cards needed for the current match
    async loadDeckSpecificCards(cardIds) {
        console.log(`🎯 Loading ${cardIds.length} specific cards via on-demand API...`);
        console.log(`⚡ Performance: Loading ${cardIds.length} cards instead of 10,357 total (${((1 - cardIds.length/10357) * 100).toFixed(1)}% reduction!)`);
        
        try {
            const response = await fetch('/api/get-deck-data', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ cardIds: cardIds })
            });
            
            const data = await response.json();
            
            if (!data.success) {
                throw new Error(data.error || 'Failed to load deck-specific cards');
            }
            
            console.log(`✅ Successfully loaded ${data.count}/${data.requested} cards from database`);
            if (data.missing && data.missing.length > 0) {
                console.warn(`⚠️ Missing ${data.missing.length} cards:`, data.missing);
            }
            
            // Clear and rebuild the card database with only the needed cards
            this.cardDatabase = {};
            
            data.cards.forEach(card => {
                // Fix image URL to be absolute path
                let imageUrl = card.image_url;
                if (imageUrl && !imageUrl.startsWith('/') && !imageUrl.startsWith('http')) {
                    imageUrl = '/' + imageUrl; // Add leading slash for absolute path
                }
                
                this.cardDatabase[card.id] = {
                    id: card.id,
                    name: card.name,
                    type: card.type,
                    difficulty: parseInt(card.difficulty) || 0,
                    check: parseInt(card.control) || 0,
                    block: parseInt(card.block_modifier) || 0,
                    block_zone: card.block_zone || 'mid',
                    damage: parseInt(card.damage) || 0,
                    speed: parseInt(card.speed) || 0,
                    attack_zone: card.attack_zone || 'mid',
                    symbols: card.symbols || '',
                    text: card.text || '',
                    image_url: imageUrl,
                    vitality: parseInt(card.vitality) || 0,
                    hand_size: parseInt(card.hand_size) || 0,
                    keywords: card.keywords || '',
                    enhances: card.enhances || '',
                    responses: card.responses || '',
                    static_abilities: card.static_abilities || ''
                };
            });
            
            console.log(`🎯 On-demand card database ready: ${Object.keys(this.cardDatabase).length} cards loaded`);
            console.log(`💾 Memory efficiency: Using ~${(Object.keys(this.cardDatabase).length * 0.5).toFixed(1)}KB instead of ~5MB`);
            return true;
            
        } catch (error) {
            console.error('❌ Error loading deck-specific cards:', error);
            return false;
        }
    }

    // DEPRECATED: Old method that loads all 50,000+ cards (kept for backward compatibility)
    async loadCardDatabase() {
        console.log('🔄 Loading card database from API...');
        try {
            // Load ALL cards from our API (bypass pagination by setting a very large page size)
            const response = await fetch('/api/cards?page=1&pageSize=50000');
            const data = await response.json();
            
            this.cardDatabase = {};
            // Handle the API response format: {success: true, count: X, cards: [...]}
            const cards = data.cards || data;
            // Filter cards to only include those with valid local image URLs (same as deckbuilder)
            const allFetchedCards = cards;
            const cardsWithImages = allFetchedCards.filter(card => 
                card.image_url && (card.image_url.startsWith('/scraped_images/') || card.image_url.startsWith('final_images/') || card.image_url.startsWith('scraped_images/'))
            );
            
            console.log(`📚 Loaded ${allFetchedCards.length} cards from API`);
            console.log(`🖼️ Filtered to ${cardsWithImages.length} cards with valid local images`);
            console.log(`📈 Image coverage: ${((cardsWithImages.length / allFetchedCards.length) * 100).toFixed(1)}%`);
            
            cardsWithImages.forEach(card => {
                this.cardDatabase[card.id] = {
                    id: card.id,
                    name: card.name,
                    type: card.type,
                    difficulty: parseInt(card.difficulty) || 0,
                    check: parseInt(card.control) || 0,
                    block: parseInt(card.block_modifier) || 0,
                    block_zone: card.block_zone || 'mid',
                    damage: parseInt(card.damage) || 0,
                    speed: parseInt(card.speed) || 0,
                    attack_zone: card.attack_zone || 'mid',
                    symbols: card.symbols || '',
                    text: card.text || '',
                    image_url: card.image_url,
                    vitality: parseInt(card.vitality) || 0,
                    hand_size: parseInt(card.hand_size) || 0,
                    keywords: card.keywords || '',
                    enhances: card.enhances || '',
                    responses: card.responses || '',
                    static_abilities: card.static_abilities || ''
                };
            });
            console.log('✅ Card database fully loaded:', Object.keys(this.cardDatabase).length, 'cards');
            return true;
        } catch (error) {
            console.error('❌ Error loading card database:', error);
            return false;
        }
    }

    startGame() {
        console.log('🎮 === STARTING COMPLETE UVS GAME SEQUENCE ===');
        
        if (!this.players || this.players.length < 2) {
            console.error('❌ Cannot start game: Need 2 players');
            return false;
        }
        
        // Step 1: Initialize game state
        this.gameState.gameStarted = true;
        this.gameState.phase = 'setup';
        this.gameState.step = 'initialization';
        this.gameState.turn = 0; // Will become 1 after setup
        
        console.log('🎯 Step 1: Game state initialized');
        
        // Step 2: Set up initial zones for both players
        this.players.forEach((player, index) => {
            console.log(`🎯 Setting up Player ${index + 1}...`);
            
            // Place character in character zone
            if (player.character && player.character.length > 0) {
                const character = player.character[0];
                console.log(`👤 Character: ${character.name}`);
                
                // Set character's vitality and hand size
                player.vitality = character.vitality || 20;
                player.maxVitality = player.vitality;
                player.handSize = character.hand_size || 7;
                console.log(`❤️ Starting vitality: ${player.vitality}, Hand size: ${player.handSize}`);
            }
            
            // Shuffle deck
            player.deck.shuffle();
            console.log(`🔀 Deck shuffled (${player.deck.cards.length} cards)`);
        });
        
        // Initialize advanced game state
        this.initializeAdvancedGameState();
        
        // Step 3: Determine first player randomly
        this.determineFirstPlayer();
        
        // Step 4: Draw opening hands
        this.drawOpeningHands();
        
        // Step 5: Enter mulligan phase
        console.log('🔍 DEBUG: About to enter mulligan phase...');
        this.enterMulliganPhase();
        console.log('🔍 DEBUG: Mulligan phase entered, current phase:', this.gameState.phase);
        
        console.log('✅ Complete game setup finished - waiting for mulligan decisions');
        this.updateUI();
        
        return true;
    }

    initializeAdvancedGameState() {
        console.log('🎮 Initializing advanced game state...');
        
        // Initialize attack sequence tracking
        this.gameState.attackSequence = {
            currentAttack: null,
            currentBlock: null,
            damageModifier: 0,
            speedModifier: 0,
            blockModifier: 0,
            phase: 'none' // none, enhance, block, damage, reversal
        };
        
        // CRITICAL: Attack Stack system for handling multiple attacks
        this.gameState.attackStack = [];
        this.gameState.processingAttackStack = false;
        
        // Initialize timing windows
        this.gameState.timingWindows = {
            current: 'none',
            available: [],
            priority: 0
        };
        
        // Initialize response system
        this.gameState.responseSystem = {
            pendingResponses: [],
            activeResponses: [],
            responseStack: []
        };
        
        // Initialize effect tracking
        this.gameState.effects = {
            static: [],
            triggered: [],
            pending: [],
            resolved: []
        };
        
        console.log('✅ Advanced game state initialized');
    }
    
    /**
     * Step 3: Randomly determine which player goes first
     * The first player's character starts committed (UVS rules)
     */
    determineFirstPlayer() {
        console.log('🎲 === DETERMINING FIRST PLAYER ===');
        
        // Random determination (50/50 chance)
        const firstPlayer = Math.random() < 0.5 ? 0 : 1;
        
        this.gameState.activePlayer = firstPlayer;
        this.gameState.firstPlayer = firstPlayer;
        this.coinFlipWinner = firstPlayer; // For compatibility
        
        console.log(`🎯 RANDOM DETERMINATION: Player ${firstPlayer + 1} goes first!`);
        
        // Commit the first player's character (UVS rule: first player starts committed)
        const firstPlayerObj = this.players[firstPlayer];
        if (firstPlayerObj.character && firstPlayerObj.character.length > 0) {
            firstPlayerObj.character[0].committed = true;
            firstPlayerObj.character[0].ready = false;
            console.log(`⚡ Player ${firstPlayer + 1}'s character starts committed (first player rule)`);
        }
        
        return firstPlayer;
    }
    
    /**
     * Step 4: Draw opening hands for both players
     */
    drawOpeningHands() {
        console.log('🎴 === DRAWING OPENING HANDS ===');
        
        this.players.forEach((player, index) => {
            const handSize = player.handSize || 7;
            
            console.log(`👤 Player ${index + 1} drawing ${handSize} cards...`);
            
            // Draw cards equal to character's hand size
            for (let i = 0; i < handSize; i++) {
                if (player.deck.cards.length > 0) {
                    const drawnCard = player.deck.cards.pop();
                    player.hand.cards.push(drawnCard);
                }
            }
            
            console.log(`✋ Player ${index + 1} drew ${player.hand.cards.length} cards for opening hand`);
        });
        
        console.log('✅ Opening hands drawn for both players');
    }
    
    /**
     * Step 5: Enter mulligan phase
     */
    enterMulliganPhase() {
        console.log('🔄 === ENTERING MULLIGAN PHASE ===');
        
        // Debug: Check if firstPlayer is set
        console.log('🔍 DEBUG: firstPlayer value:', this.gameState.firstPlayer);
        console.log('🔍 DEBUG: activePlayer value:', this.gameState.activePlayer);
        
        this.gameState.phase = 'mulligan';
        this.gameState.step = 'first_player_decision';
        this.gameState.mulliganDecisions = [null, null]; // Track decisions for both players
        
        // Ensure we have a valid first player
        if (this.gameState.firstPlayer === undefined || this.gameState.firstPlayer === null) {
            console.log('⚠️ firstPlayer not set, defaulting to Player 1 (index 0)');
            this.gameState.firstPlayer = 0;
            this.gameState.activePlayer = 0;
        }
        
        this.gameState.currentMulliganPlayer = this.gameState.firstPlayer;
        
        console.log(`👤 Player ${this.gameState.firstPlayer + 1} (first player) must decide first`);
        console.log('🔍 DEBUG: currentMulliganPlayer set to:', this.gameState.currentMulliganPlayer);
        console.log('🎮 Mulligan phase active - waiting for player decisions');
    }
    
    /**
     * Handle mulligan decision from a player
     */
    handleMulliganDecision(playerIndex, decision) {
        console.log(`🔄 Player ${playerIndex + 1} mulligan decision: ${decision}`);
        
        if (this.gameState.phase !== 'mulligan') {
            console.error('❌ Not in mulligan phase');
            return false;
        }
        
        // Record the decision
        this.gameState.mulliganDecisions[playerIndex] = decision;
        
        // If player chose to mulligan, handle it
        if (decision === 'mulligan') {
            this.performMulligan(playerIndex);
        }
        
        // Check if both players have decided
        if (this.gameState.mulliganDecisions[0] !== null && this.gameState.mulliganDecisions[1] !== null) {
            console.log('✅ Both players have made mulligan decisions');
            this.completeMulliganPhase();
        } else {
            // Switch to the other player for their decision
            const nextPlayer = (this.gameState.currentMulliganPlayer + 1) % 2;
            if (this.gameState.mulliganDecisions[nextPlayer] === null) {
                this.gameState.currentMulliganPlayer = nextPlayer;
                console.log(`👤 Now waiting for Player ${nextPlayer + 1}'s mulligan decision`);
            }
        }
        
        this.updateUI();
        return true;
    }
    
    /**
     * MODERN MULLIGAN RULES: Different rules for first and second players
     */
    performMulligan(playerIndex) {
        console.log(`🔄 Performing MODERN mulligan for Player ${playerIndex + 1}`);
        
        const player = this.players[playerIndex];
        const isFirstPlayer = (playerIndex === this.gameState.firstPlayer);
        
        if (isFirstPlayer) {
            // FIRST PLAYER: Full hand mulligan (up to 2 times)
            this.performFirstPlayerMulligan(player, playerIndex);
        } else {
            // SECOND PLAYER: Selective mulligan (put any cards on bottom, redraw once)
            this.performSecondPlayerMulligan(player, playerIndex);
        }
    }

    /**
     * First player mulligan: Full hand replacement (up to 2 times)
     */
    performFirstPlayerMulligan(player, playerIndex) {
        console.log(`🎯 FIRST PLAYER MULLIGAN: Full hand replacement for Player ${playerIndex + 1}`);
        
        // Initialize mulligan count if not set
        if (!player.mulliganCount) {
            player.mulliganCount = 0;
        }
        
        player.mulliganCount++;
        console.log(`📊 This is mulligan #${player.mulliganCount} for the first player`);
        
        // Return entire hand to deck and shuffle
        const currentHandCards = [...player.hand.cards];
        player.deck.cards = player.deck.cards.concat(currentHandCards);
        player.hand.cards = []; // Clear the hand zone
        player.deck.shuffle();
        
        console.log(`🃏 Returned entire hand (${currentHandCards.length} cards) to deck and shuffled`);
        
        // Draw new hand
        const handSize = player.handSize || 7;
        for (let i = 0; i < handSize; i++) {
            if (player.deck.cards.length > 0) {
                const drawnCard = player.deck.cards.pop();
                player.hand.cards.push(drawnCard);
            }
        }
        
        console.log(`✋ Drew new hand of ${player.hand.cards.length} cards`);
        
        // Check if second mulligan is allowed (only if no foundations in hand)
        if (player.mulliganCount === 1) {
            const hasFoundations = player.hand.cards.some(card => {
                const cardData = this.cardDatabase[card.id];
                return cardData && (cardData.card_type === 'Foundation' || cardData.type === 'foundation');
            });
            
            if (!hasFoundations) {
                console.log('💡 RULE: First player may mulligan again (no foundations in hand)');
                // Allow second mulligan (this would need UI support)
            } else {
                console.log('📜 RULE: First player cannot mulligan again (foundations found)');
            }
        }
    }

    /**
     * Second player mulligan: Selective card replacement (once only)
     */
    performSecondPlayerMulligan(player, playerIndex) {
        console.log(`🎯 SECOND PLAYER MULLIGAN: Selective replacement for Player ${playerIndex + 1}`);
        
        // For now, simulate putting some cards on bottom (in full implementation, UI would let player choose)
        const cardsToReplace = Math.floor(Math.random() * 3) + 1; // 1-3 cards
        const cardsToBottom = [];
        
        for (let i = 0; i < cardsToReplace && player.hand.cards.length > 0; i++) {
            const cardIndex = Math.floor(Math.random() * player.hand.cards.length);
            const card = player.hand.cards.splice(cardIndex, 1)[0];
            cardsToBottom.push(card);
        }
        
        // Put selected cards on bottom of deck
        player.deck.cards.unshift(...cardsToBottom);
        
        console.log(`📤 Put ${cardsToBottom.length} cards on bottom of deck`);
        
        // Draw replacement cards
        for (let i = 0; i < cardsToBottom.length; i++) {
            if (player.deck.cards.length > 0) {
                const drawnCard = player.deck.cards.pop();
                player.hand.cards.push(drawnCard);
            }
        }
        
        console.log(`✋ Drew ${cardsToBottom.length} replacement cards`);
        console.log('📜 RULE: Second player cannot mulligan again (one-time only)');
    }
    
    /**
     * Complete mulligan phase and begin first turn
     */
    completeMulliganPhase() {
        console.log('🎯 === COMPLETING MULLIGAN PHASE ===');
        
        // Begin first turn
        this.gameState.turn = 1;
        this.gameState.activePlayer = this.gameState.firstPlayer;
        
        // CRITICAL UVS RULE: Start with Start Phase (first player will skip it)
        this.gameState.phase = 'start';
        this.gameState.step = 'ready_step';
        
        console.log(`🎮 FIRST TURN BEGINS: Player ${this.gameState.activePlayer + 1}'s turn`);
        console.log('📜 Starting with Start Phase (first player will skip to Combat)');
        
        // Trigger the Start Phase logic
        this.startStartPhase();
        
        console.log('🎯 Game is now interactive - players can play cards');
    }

    /**
     * CRITICAL UVS RULE: Proper turn structure - Start Phase -> Combat Phase -> End Phase
     */
    nextPhase() {
        const phases = ['mulligan', 'start', 'combat', 'end'];
        const currentIndex = phases.indexOf(this.gameState.phase);
        const nextIndex = (currentIndex + 1) % phases.length;
        
        this.gameState.phase = phases[nextIndex];
        
        if (this.gameState.phase === 'mulligan') {
            this.gameState.step = 'mulligan';
            // Mulligan phase - no turn actions yet
        } else if (this.gameState.phase === 'start') {
            // CRITICAL: Start Phase with three sequential steps
            this.startStartPhase();
        } else if (this.gameState.phase === 'combat') {
            this.gameState.step = 'main';
            console.log('🥊 === COMBAT PHASE STARTED ===');
        } else if (this.gameState.phase === 'end') {
            this.gameState.step = 'cleanup';
            this.startEndPhase();
        }
        
        console.log(`📜 Advanced to ${this.gameState.phase} phase, step: ${this.gameState.step}`);
        this.updateUI();
    }

    /**
     * CRITICAL: Start Phase implementation with three sequential steps
     * Ready Step -> Review Step -> Draw Step
     */
    startStartPhase() {
        console.log('🌅 === START PHASE STARTED ===');
        
        // CRITICAL: First player skips their first Start Phase
        if (this.gameState.turn === 1 && this.gameState.activePlayer === this.gameState.firstPlayer) {
            console.log('📜 UVS RULE: First player skips their first Start Phase - advancing to Combat');
            this.gameState.phase = 'combat';
            this.gameState.step = 'main';
            console.log('🥊 === COMBAT PHASE STARTED (First Player Skip) ===');
            this.updateUI();
            return;
        }
        
        // Normal Start Phase - begin with Ready Step
        this.gameState.step = 'ready_step';
        this.executeReadyStep();
    }

    /**
     * Step 1: Ready Step - Ready all committed cards
     */
    executeReadyStep() {
        console.log('🔄 === READY STEP ===');
        
        const activePlayer = this.gameState.activePlayer;
        this.readyAllCards(activePlayer);
        
        // Immediately advance to Review Step
        this.gameState.step = 'review_step';
        this.executeReviewStep();
    }

    /**
     * Step 2: Review Step - Active player may discard 1 card
     */
    executeReviewStep() {
        console.log('📋 === REVIEW STEP ===');
        console.log('💡 Active player may discard 1 card from hand');
        
        // For now, auto-advance (in full implementation, wait for player decision)
        // TODO: Implement UI for optional discard
        this.gameState.step = 'draw_step';
        this.executeDrawStep();
    }

    /**
     * Step 3: Draw Step - Active player draws up to hand size
     */
    executeDrawStep() {
        console.log('🃏 === DRAW STEP ===');
        
        const activePlayer = this.gameState.activePlayer;
        this.drawToHandSize(activePlayer);
        
        // Start Phase complete - advance to Combat Phase
        this.gameState.phase = 'combat';
        this.gameState.step = 'main';
        console.log('🥊 === COMBAT PHASE STARTED ===');
        this.updateUI();
    }

    /**
     * Start End Phase processing
     */
    startEndPhase() {
        console.log('🏁 === END PHASE STARTED ===');
        this.endTurn();
    }

    nextTurn() {
        console.log('🔄 === STARTING NEXT TURN ===');
        
        // Switch active player
        this.gameState.activePlayer = (this.gameState.activePlayer + 1) % 2;
        this.gameState.turn++;
        
        // Reset Frenzy counter for new turn
        this.gameState.blockedAttacksThisTurn = 0;
        console.log('🌪️ FRENZY RESET: Blocked attacks counter reset for new turn');
        
        console.log(`🎯 Turn ${this.gameState.turn}: Player ${this.gameState.activePlayer + 1} is now active`);
        
        // CRITICAL: Trigger timing system events
        this.triggerAbilityEvent('turn_start', {
            turn: this.gameState.turn,
            activePlayer: this.gameState.activePlayer
        });
        
        // Reset turn-based ability restrictions
        if (window.uiController && window.uiController.abilityTiming) {
            window.uiController.abilityTiming.resetTurnRestrictions();
        }
        
        // CRITICAL: Start new turn with Start Phase
        this.gameState.phase = 'start';
        this.gameState.step = 'ready_step';
        
        // Trigger the Start Phase logic
        this.startStartPhase();
        
        this.updateUI();
    }

    /**
     * Trigger ability timing system events
     */
    triggerAbilityEvent(eventName, eventData = {}) {
        if (window.uiController && window.uiController.abilityTiming) {
            window.uiController.abilityTiming.triggerEvent(eventName, eventData);
        }
    }

    // === INTEGRATED CARD PLAYING MECHANICS ===

    canPlayCard(card, playerIndex) {
        const player = this.players[playerIndex];
        const cardData = this.cardDatabase[card.id];
        
        if (!cardData) {
            return { canPlay: false, reason: 'Card not found in database' };
        }

        // Check if it's the right phase
        if (this.gameState.phase === 'start' && cardData.type !== 'character') {
            return { canPlay: false, reason: 'Can only play character during start phase' };
        }

        // Check if player has resources
        if (cardData.type === 'foundation' && player.foundations.length >= 5) {
            return { canPlay: false, reason: 'Maximum foundations reached' };
        }

        // Check if player has the card in hand OR if it's a Tenacious card in foundations
        const cardInHand = player.hand.cards.find(c => c.id === card.id);
        const cardInFoundations = player.foundations.cards.find(c => c.id === card.id);
        
        if (!cardInHand) {
            // Check if it's a Tenacious card in foundations
            if (cardInFoundations && this.isCardTenacious(cardInFoundations, cardData)) {
                console.log('💪 TENACIOUS: Card can be played from committed foundations');
                // Allow Tenacious cards to be played even when committed
            } else {
                return { canPlay: false, reason: 'Card not in hand' };
            }
        }

        // === SYMBOL VALIDATION (Modern UVS Rules) ===
        const symbolCheck = player.canPlayCardBySymbols(cardData);
        if (!symbolCheck.canPlay) {
            return { canPlay: false, reason: symbolCheck.reason };
        }

        // === UNIQUE KEYWORD VALIDATION ===
        if (window.generalizedCardAbilitySystem) {
            const parsedAbilities = window.generalizedCardAbilitySystem.parseCardAbilities(cardData);
            const uniqueKeyword = parsedAbilities.keywords.find(k => k.type === 'unique');
            
            if (uniqueKeyword) {
                const context = {
                    game: this,
                    attacker: playerIndex,
                    defender: 1 - playerIndex,
                    attackCard: card,
                    attackData: cardData
                };
                
                const handler = window.generalizedCardAbilitySystem.keywordAbilities['unique'];
                if (handler) {
                    const uniqueResult = handler(uniqueKeyword, context);
                    if (!uniqueResult) {
                        return { canPlay: false, reason: 'UNIQUE: Another copy is already in play' };
                    }
                }
            }
        }

        // Check control requirement with progressive difficulty
        const controlCheck = this.makeControlCheck(playerIndex, cardData.check || 0);
        if (!controlCheck.success) {
            // Control check failed - check if player can pay with foundations/character
            const canPayCost = this.handleFailedControlCheck(playerIndex, controlCheck, card);
            if (canPayCost.success) {
                console.log(`✅ Control check passed by committing cards: ${canPayCost.reason}`);
                return { canPlay: true, reason: canPayCost.reason, committedCards: canPayCost.committedCards };
            } else {
                return { canPlay: false, reason: `Control check failed: ${controlCheck.reason}. ${canPayCost.reason}` };
            }
        }

        return { canPlay: true };
    }

    /**
     * Check if a card has the Tenacious keyword
     */
    isCardTenacious(card, cardData) {
        // Check if card is already marked as tenacious
        if (card.tenacious || card.playableWhileCommitted) {
            return true;
        }
        
        // Check if card has Tenacious keyword in its abilities
        if (window.generalizedCardAbilitySystem && cardData) {
            const parsedAbilities = window.generalizedCardAbilitySystem.parseCardAbilities(cardData);
            const tenaciousKeywords = parsedAbilities.keywords.filter(k => k.type === 'tenacious');
            
            if (tenaciousKeywords.length > 0) {
                // Mark the card as tenacious for future reference
                card.tenacious = true;
                card.playableWhileCommitted = true;
                console.log('💪 TENACIOUS: Card marked as playable while committed');
                return true;
            }
        }
        
        return false;
    }

    playCard(card, playerIndex, targetZone = null) {
        const canPlay = this.canPlayCard(card, playerIndex);
        if (!canPlay.canPlay) {
            console.log(`❌ Cannot play card: ${canPlay.reason}`);
            
            // Handle failed card play - move card to discard pile
            if (canPlay.reason.includes('Control check failed')) {
                return this.handleFailedCardPlay(playerIndex, card, canPlay.reason);
            }
            
            return false;
        }
        
        // Log if cards were committed during control check
        if (canPlay.committedCards && canPlay.committedCards.length > 0) {
            console.log(`💳 Cards committed during control check:`, canPlay.committedCards.map(c => c.name));
        }

        const player = this.players[playerIndex];
        const cardData = this.cardDatabase[card.id];

        // Remove card from hand
        const handIndex = player.hand.findIndex(c => c.id === card.id);
        if (handIndex !== -1) {
            player.hand.splice(handIndex, 1);
        }

        // Add card to appropriate zone
        if (cardData.type === 'character') {
            player.character = [card];
        } else if (cardData.type === 'foundation') {
            player.foundations.push(card);
        } else if (cardData.type === 'asset') {
            player.assets.push(card);
        } else if (cardData.type === 'attack') {
            // Attack cards go to card pool and start attack sequence
            player.cardPool.push(card);
            console.log(`⚔️ Attack card played - starting Attack Sequence`);
            
            // CRITICAL: Check for Multiple keyword and add to Attack Stack
            this.handleMultipleKeyword(card, playerIndex);
            
            // Start the complete Attack Sequence
            this.startAttackSequence(card, playerIndex, targetZone || 'mid');
            
            // Don't return yet - let attack sequence complete
        } else if (cardData.type === 'action') {
            if (targetZone === 'cardpool') {
                player.cardPool.push(card);
            } else {
                player.cardPool.push(card);
            }
        }

        // Use universal ability system if available
        if (typeof moveCardToZone === 'function') {
            moveCardToZone(card, targetZone || cardData.type, playerIndex);
        }

        console.log(`✅ Card played: ${cardData.name} to ${targetZone || cardData.type}`);
        
        // Only update UI if not an attack (attack sequence handles its own updates)
        if (cardData.type !== 'attack') {
            this.updateUI();
        }
        
        return true;
    }

    // === INTEGRATED CONTROL CHECK SYSTEM ===

    /**
     * Perform a UFS Control Check
     * Player discards top card of deck, Control Value must meet Total Difficulty
     */
    makeControlCheck(playerIndex, baseDifficulty) {
        const player = this.players[playerIndex];
        
        if (!player || player.deck.cards.length === 0) {
            console.error(`❌ Control Check failed: Player ${playerIndex + 1} has no cards in deck`);
            return {
                success: false,
                reason: 'No cards in deck for control check',
                controlValue: 0,
                totalDifficulty: baseDifficulty,
                baseDifficulty: baseDifficulty,
                progressiveDifficulty: 0
            };
        }
        
        // Calculate Progressive Difficulty: +1 per card in card pool
        const progressiveDifficulty = player.cardPool.cards.length;
        
        // Apply Breaker penalties (reduces control value)
        let breakerPenalty = 0;
        if (this.gameState.breakerPenalties && this.gameState.breakerPenalties[playerIndex]) {
            breakerPenalty = this.gameState.breakerPenalties[playerIndex];
            console.log(`💥 BREAKER: Applying -${breakerPenalty} penalty to control check`);
            // Remove the penalty after using it
            delete this.gameState.breakerPenalties[playerIndex];
        }
        
        const totalDifficulty = baseDifficulty + progressiveDifficulty;
        
        // Perform control check: discard top card of deck
        const topCard = player.deck.cards.pop();
        const baseControlValue = topCard.control || 0;
        
        // Apply Breaker penalty to control value
        const effectiveControlValue = Math.max(0, baseControlValue - breakerPenalty);
        
        // Move the checked card to discard pile
        player.discard.cards.push(topCard);
        
        const success = effectiveControlValue >= totalDifficulty;
        
        const logMessage = breakerPenalty > 0 
            ? `🎲 Control Check: ${baseControlValue} - ${breakerPenalty} (Breaker) = ${effectiveControlValue} vs ${totalDifficulty} (${baseDifficulty} + ${progressiveDifficulty} progressive)`
            : `🎲 Control Check: ${effectiveControlValue} vs ${totalDifficulty} (${baseDifficulty} + ${progressiveDifficulty} progressive)`;
        console.log(logMessage);
        console.log(`   Checked card: ${topCard.name} (Control: ${baseControlValue})`);
        if (breakerPenalty > 0) {
            console.log(`   💥 Breaker penalty applied: -${breakerPenalty}`);
        }
        console.log(`   Result: ${success ? '✅ SUCCESS' : '❌ FAILED'}`);
        
        return {
            success: success,
            controlValue: effectiveControlValue,
            baseControlValue: baseControlValue,
            breakerPenalty: breakerPenalty,
            totalDifficulty: totalDifficulty,
            baseDifficulty: baseDifficulty,
            progressiveDifficulty: progressiveDifficulty,
            checkedCard: topCard,
            reason: success ? 'Control check passed' : 'Control check failed'
        };
    }

    /**
     * Apply Breaker penalty to a player's next control check
     */
    applyBreakerPenalty(playerIndex, penaltyValue) {
        if (!this.gameState.breakerPenalties) {
            this.gameState.breakerPenalties = {};
        }
        
        // Add to existing penalty if one exists
        if (this.gameState.breakerPenalties[playerIndex]) {
            this.gameState.breakerPenalties[playerIndex] += penaltyValue;
        } else {
            this.gameState.breakerPenalties[playerIndex] = penaltyValue;
        }
        
        console.log(`💥 BREAKER: Applied -${penaltyValue} penalty to Player ${playerIndex + 1}'s next control check`);
        console.log(`   Total penalty now: -${this.gameState.breakerPenalties[playerIndex]}`);
    }
    
    /**
     * Handle failed control check with foundation/character commitment
     */
    handleFailedControlCheck(playerIndex, failedCheck, cardToPlay) {
        const player = this.players[playerIndex];
        const cardData = this.cardDatabase[cardToPlay.id];
        
        console.log(`🔄 Handling failed control check for ${cardData.name}`);
        console.log(`   Required: ${failedCheck.totalDifficulty}, Got: ${failedCheck.controlValue}`);
        console.log(`   Need: ${failedCheck.totalDifficulty - failedCheck.controlValue} more control value`);
        
        // Calculate how much more control value is needed
        const additionalControlNeeded = failedCheck.totalDifficulty - failedCheck.controlValue;
        
        // Find available foundations and character to commit
        const availableCards = player.getReadyCards();
        
        console.log(`   Available cards to commit: ${availableCards.length}`);
        availableCards.forEach(card => {
            console.log(`     - ${card.name} (${card.type})`);
        });
        
        // Check if player can pay the cost
        if (availableCards.length < additionalControlNeeded) {
            console.log(`❌ Cannot pay control check cost: need ${additionalControlNeeded}, have ${availableCards.length}`);
            return {
                success: false,
                reason: `Cannot pay control check cost: need ${additionalControlNeeded}, have ${availableCards.length}`,
                canPay: false
            };
        }
        
        // Player can pay the cost - commit the required cards
        const cardsToCommit = availableCards.slice(0, additionalControlNeeded);
        
        console.log(`💳 Committing ${cardsToCommit.length} cards to pass control check:`);
        cardsToCommit.forEach(card => {
            card.card.committed = true;
            card.card.ready = false;
            console.log(`   - Committed ${card.name} (${card.type})`);
        });
        
        return {
            success: true,
            reason: `Control check passed by committing ${cardsToCommit.length} cards`,
            committedCards: cardsToCommit,
            canPay: true
        };
    }

    // === COMPLETE ATTACK SEQUENCE SYSTEM ===

    /**
     * Start the complete Attack Sequence after an attack is successfully played
     */
    startAttackSequence(attackCard, playerIndex, targetZone = 'mid') {
        const player = this.players[playerIndex];
        const opponent = this.players[1 - playerIndex];
        const attackData = this.cardDatabase[attackCard.id];
        
        if (!attackData) {
            console.log('❌ Attack card not found in database');
            return false;
        }

        console.log(`⚔️ Starting Attack Sequence for ${attackData.name}`);
        console.log(`   Attacker: Player ${playerIndex + 1}`);
        console.log(`   Target Zone: ${targetZone}`);
        console.log(`   Attack Speed: ${attackData.speed || 0}, Damage: ${attackData.damage || 0}`);

        // Initialize attack sequence state
        this.gameState.currentAttack = {
            card: attackCard,
            data: attackData,
            attacker: playerIndex,
            defender: 1 - playerIndex,
            targetZone: targetZone,
            phase: 'enhance',
            step: 'start',
            enhancements: [],
            blocks: [],
            finalDamage: attackData.damage || 0,
            resolved: false
        };

        // CRITICAL: Execute keyword abilities for the attack
        this.executeAttackKeywords(attackCard, playerIndex);

        // Check for FLASH keyword - skip enhance step entirely
        if (attack.hasFlash || attack.skipEnhanceStep) {
            console.log('⚡ FLASH: Skipping enhance step entirely!');
            this.startBlockStep();
        } else {
            // Trigger attack_played event
            this.triggerAbilityEvent('attack_played', {
                attackCard: attackCard,
                playerIndex: playerIndex,
                targetZone: targetZone
            });
            
            // Start with Enhance Step
            this.startEnhanceStep();
        }
        
        return true;
    }

    /**
     * LEGACY KEYWORDS: Execute keyword abilities for an attack card
     */
    executeAttackKeywords(attackCard, playerIndex) {
        console.log(`🎯 Checking for keyword abilities on ${this.cardDatabase[attackCard.id].name}...`);
        
        if (!window.generalizedCardAbilitySystem) {
            console.log('⚠️ Generalized Card Ability System not available');
            return;
        }
        
        const attackData = this.cardDatabase[attackCard.id];
        const parsedAbilities = window.generalizedCardAbilitySystem.parseCardAbilities(attackData);
        
        if (!parsedAbilities.keywords || parsedAbilities.keywords.length === 0) {
            console.log('   No keywords found');
            return;
        }
        
        console.log(`   Found ${parsedAbilities.keywords.length} keyword(s):`, parsedAbilities.keywords.map(k => k.type));
        
        // Execute each keyword ability
        parsedAbilities.keywords.forEach(keyword => {
            const context = {
                game: this,
                attacker: playerIndex,
                defender: 1 - playerIndex,
                attackCard: attackCard,
                attackData: attackData
            };
            
            console.log(`   🎯 Executing ${keyword.type} keyword...`);
            
            // Get the handler for this keyword
            const handler = window.generalizedCardAbilitySystem.keywordAbilities[keyword.type];
            if (handler) {
                try {
                    const result = handler(keyword, context);
                    console.log(`   ${result ? '✅' : '❌'} ${keyword.type} keyword result:`, result);
                } catch (error) {
                    console.error(`❌ Error executing ${keyword.type} keyword:`, error);
                }
            } else {
                console.log(`   ⚠️ No handler found for ${keyword.type} keyword`);
            }
        });
    }

    /**
     * Start the Enhance Step of the Attack Sequence
     */
    startEnhanceStep() {
        const attack = this.gameState.currentAttack;
        if (!attack) return;

        console.log(`🎯 Starting Enhance Step for ${attack.data.name}`);
        attack.phase = 'enhance';
        attack.step = 'start';
        
        // Trigger enhance_step event
        this.triggerAbilityEvent('enhance_step', {
            attackCard: attack.card,
            attacker: attack.attacker,
            defender: attack.defender
        });
        
        // Check for Blitz keyword (either from keyword system or attack flags)
        if (attack.hasBlitz || attack.blitzPriority || (attack.data.keywords && attack.data.keywords.includes('Blitz'))) {
            console.log(`⚡ BLITZ: Attacker gets immediate enhance opportunity with priority`);
            this.handleBlitzEnhance();
        } else {
            // Normal enhance step - attacker goes first
            this.offerEnhance(attack.attacker);
        }
    }

    /**
     * Handle Blitz keyword - attacker gets immediate enhance opportunity
     */
    handleBlitzEnhance() {
        const attack = this.gameState.currentAttack;
        console.log(`⚡ Blitz: Attacker gets immediate enhance opportunity`);
        
        // Trigger Blitz-specific effects
        this.triggerStepEffects('blitzEnhance', {
            attack: attack,
            attacker: attack.attacker
        });
        
        // Offer enhance to attacker
        this.offerEnhance(attack.attacker);
    }

    /**
     * Offer enhance opportunity to a specific player
     */
    offerEnhance(playerIndex) {
        const attack = this.gameState.currentAttack;
        if (!attack || attack.phase !== 'enhance') return;

        const player = this.players[playerIndex];
        console.log(`🎯 Offering enhance opportunity to Player ${playerIndex + 1}`);

        // Check what enhance abilities are available
        const availableEnhances = this.getAvailableEnhances(playerIndex);
        
        if (availableEnhances.length > 0) {
            console.log(`   Available enhances: ${availableEnhances.map(e => e.name).join(', ')}`);
            // In a real UI, this would show enhance options to the player
            // For now, we'll simulate the enhance step
            this.simulateEnhanceStep(playerIndex);
        } else {
            console.log(`   No enhances available - passing`);
            this.passEnhance(playerIndex);
        }
    }

    /**
     * Get all available enhance abilities for a player during enhance step
     */
    getAvailableEnhances(playerIndex) {
        const player = this.players[playerIndex];
        const attack = this.gameState.currentAttack;
        const availableEnhances = [];

        // Check hand for enhance action cards
        player.hand.forEach(card => {
            const cardData = this.cardDatabase[card.id];
            if (cardData && cardData.enhance) {
                availableEnhances.push({
                    source: 'hand',
                    card: card,
                    data: cardData,
                    type: 'action'
                });
            }
        });

        // Check staging area for enhance abilities
        player.stage.cards.forEach(card => {
            const cardData = this.cardDatabase[card.id];
            if (cardData && cardData.enhance) {
                availableEnhances.push({
                    source: 'staging',
                    card: card,
                    data: cardData,
                    type: 'staging'
                });
            }
        });

        // Check character for enhance abilities
        if (player.character.cards.length > 0) {
            const character = player.character.cards[0];
            const charData = this.cardDatabase[character.id];
            if (charData && charData.enhance) {
                availableEnhances.push({
                    source: 'character',
                    card: character,
                    data: charData,
                    type: 'character'
                });
            }
        }

        // Check for EX keyword enhance abilities
        if (this.gameState.enhanceAbilities) {
            const exEnhances = this.gameState.enhanceAbilities.filter(enhance => 
                enhance.type === 'ex' && 
                enhance.player === playerIndex && 
                enhance.available
            );
            
            exEnhances.forEach(exEnhance => {
                if (player.momentum.cards.length > 0) { // Only if player has momentum to discard
                    availableEnhances.push({
                        source: 'keyword',
                        type: 'ex_keyword',
                        enhance: exEnhance,
                        data: exEnhance.sourceCard,
                        description: `EX: ${exEnhance.value} (Discard momentum for +${exEnhance.value} speed per momentum)`
                    });
                }
            });
        }

        return availableEnhances;
    }

    /**
     * Simulate the enhance step (in real UI, this would be player choice)
     */
    simulateEnhanceStep(playerIndex) {
        const attack = this.gameState.currentAttack;
        const player = this.players[playerIndex];
        
        // For now, randomly decide whether to enhance or pass
        const shouldEnhance = Math.random() > 0.5;
        
        if (shouldEnhance) {
            const availableEnhances = this.getAvailableEnhances(playerIndex);
            if (availableEnhances.length > 0) {
                const chosenEnhance = availableEnhances[0]; // Pick first available
                this.playEnhance(playerIndex, chosenEnhance);
            } else {
                this.passEnhance(playerIndex);
            }
        } else {
            this.passEnhance(playerIndex);
        }
    }

    /**
     * Play an enhance ability
     */
    playEnhance(playerIndex, enhanceData) {
        const attack = this.gameState.currentAttack;
        const player = this.players[playerIndex];
        
        // Handle EX keyword enhances differently
        if (enhanceData.type === 'ex_keyword') {
            this.executeEXEnhance(playerIndex, enhanceData.enhance);
            return;
        }
        
        console.log(`💫 Player ${playerIndex + 1} plays enhance: ${enhanceData.data.name}`);
        
        // Add to enhancements list
        attack.enhancements.push({
            player: playerIndex,
            enhance: enhanceData,
            resolved: false
        });

        // Apply enhance effects
        this.applyEnhanceEffects(playerIndex, enhanceData);
        
        // Continue enhance step
        this.continueEnhanceStep();
    }

    /**
     * Execute EX keyword enhance - discard momentum for speed boost
     */
    executeEXEnhance(playerIndex, exEnhance) {
        const attack = this.gameState.currentAttack;
        const player = this.players[playerIndex];
        const speedPerMomentum = exEnhance.value || 1;
        
        console.log(`💫 EX: Player ${playerIndex + 1} activating EX enhance`);
        console.log(`⚡ EX RULE: Can discard 1 or more momentum for cumulative +${speedPerMomentum} speed each`);
        
        // In a real UI, player would choose how much momentum to discard
        // For now, simulate intelligent choice: discard up to available momentum or reasonable amount
        const maxMomentumAvailable = player.momentum.cards.length;
        const reasonableAmount = Math.min(3, maxMomentumAvailable); // Cap at 3 for simulation
        const momentumToDiscard = reasonableAmount;
        
        if (momentumToDiscard > 0) {
            // Discard momentum
            for (let i = 0; i < momentumToDiscard; i++) {
                const discardedCard = player.momentum.cards.pop();
                player.discard.cards.push(discardedCard);
                console.log(`💫 EX: Discarded ${discardedCard.name || 'momentum card'} for speed boost`);
            }
            
            // Apply speed boost
            const speedBoost = momentumToDiscard * speedPerMomentum;
            if (!attack.speedBonus) {
                attack.speedBonus = 0;
            }
            attack.speedBonus += speedBoost;
            
            console.log(`💫 EX: Attack gains +${speedBoost} speed (${momentumToDiscard} momentum × ${speedPerMomentum})`);
            
            // Add to enhancements list for tracking
            attack.enhancements.push({
                player: playerIndex,
                enhance: {
                    type: 'ex_keyword',
                    name: `EX: +${speedBoost} speed`,
                    effect: `Speed +${speedBoost}`
                },
                resolved: true
            });
            
            // Mark this EX enhance as used
            exEnhance.available = false;
        } else {
            console.log(`💫 EX: No momentum available to discard`);
        }
        
        // Continue enhance step
        this.continueEnhanceStep();
    }

    /**
     * Apply the effects of an enhance ability
     */
    applyEnhanceEffects(playerIndex, enhanceData) {
        const attack = this.gameState.currentAttack;
        const enhance = enhanceData.data.enhance;
        
        if (enhance) {
            console.log(`   Applying enhance effects: ${enhance}`);
            
            // Parse and apply enhance effects
            if (enhance.includes('+')) {
                const match = enhance.match(/\+(\d+)/);
                if (match) {
                    const bonus = parseInt(match[1]);
                    attack.finalDamage += bonus;
                    console.log(`   Damage increased by ${bonus} to ${attack.finalDamage}`);
                }
            }
            
            // Mark as resolved
            const enhanceEntry = attack.enhancements.find(e => e.enhance === enhanceData);
            if (enhanceEntry) {
                enhanceEntry.resolved = true;
            }
        }
    }

    /**
     * Continue the enhance step after playing an enhance
     */
    continueEnhanceStep() {
        const attack = this.gameState.currentAttack;
        if (!attack || attack.phase !== 'enhance') return;

        // Offer enhance to the other player
        const lastEnhance = attack.enhancements[attack.enhancements.length - 1];
        const nextPlayer = 1 - lastEnhance.player;
        this.offerEnhance(nextPlayer);
    }

    /**
     * Pass on enhance opportunity
     */
    passEnhance(playerIndex) {
        const attack = this.gameState.currentAttack;
        console.log(`⏭️ Player ${playerIndex + 1} passes on enhance`);
        
        // Check if both players have passed consecutively
        if (this.checkConsecutivePasses()) {
            console.log(`✅ Both players passed consecutively - moving to Block Step`);
            this.startBlockStep();
        } else {
            // Offer enhance to the other player
            const nextPlayer = 1 - playerIndex;
            this.offerEnhance(nextPlayer);
        }
    }

    /**
     * Check if both players have passed consecutively
     */
    checkConsecutivePasses() {
        const attack = this.gameState.currentAttack;
        if (!attack || attack.phase !== 'enhance') return false;
        
        // This is a simplified check - in real implementation, track pass history
        return attack.enhancements.length >= 2 || Math.random() > 0.7; // Simulate pass
    }

    /**
     * Pass on block step
     */
    passBlock(playerIndex) {
        const attack = this.gameState.currentAttack;
        console.log(`⏭️ Player ${playerIndex + 1} passes on block`);
        
        if (!attack || attack.phase !== 'block') {
            console.error('❌ Not in block step');
            return false;
        }
        
        // No block declared - move to damage step
        console.log('🎯 No block declared - proceeding to damage step');
        attack.phase = 'damage';
        attack.step = 'resolve';
        
        // Calculate final damage (no block to reduce damage)
        attack.finalDamage = (attack.data.damage || 0) + (attack.damageModifier || 0);
        
        console.log(`💥 Final damage: ${attack.finalDamage} (unblocked)`);
        
        // Update UI to show damage step
        if (window.uiController) {
            window.uiController.updateDisplay();
        }
        
        return true;
    }

    /**
     * Resolve damage step (UI-callable version)  
     */
    resolveDamageStep() {
        const attack = this.gameState.currentAttack;
        console.log(`💥 Resolving damage step`);
        
        if (!attack || attack.phase !== 'damage') {
            console.error('❌ Not in damage step');
            return false;
        }
        
        const attacker = this.players[attack.attacker];
        const defender = this.players[attack.defender];
        const finalDamage = attack.finalDamage || attack.data.damage || 0;
        
        console.log(`💥 Dealing ${finalDamage} damage to Player ${attack.defender + 1}`);
        
        // Apply damage to defender
        defender.vitality = Math.max(0, defender.vitality - finalDamage);
        
        console.log(`❤️ Player ${attack.defender + 1} vitality: ${defender.vitality}`);
        
        // Check for victory condition
        if (defender.vitality <= 0) {
            console.log(`🏆 Player ${attack.attacker + 1} wins! Player ${attack.defender + 1} has 0 vitality`);
            this.gameState.winner = attack.attacker;
            this.gameState.gameOver = true;
        }
        
        // Complete the attack sequence
        this.completeAttackSequence();
        
        return true;
    }

    /**
     * Start the Block Step of the Attack Sequence
     */
    startBlockStep() {
        const attack = this.gameState.currentAttack;
        if (!attack) return;

        console.log(`🛡️ Starting Block Step for ${attack.data.name}`);
        attack.phase = 'block';
        attack.step = 'start';
        
        // Offer block opportunity to defender
        this.offerBlock(attack.defender);
    }

    /**
     * Offer block opportunity to the defender
     */
    offerBlock(defenderIndex) {
        const attack = this.gameState.currentAttack;
        const defender = this.players[defenderIndex];
        
        console.log(`🛡️ Offering block opportunity to Player ${defenderIndex + 1}`);
        
        // Check what blocks are available
        const availableBlocks = this.getAvailableBlocks(defenderIndex);
        
        if (availableBlocks.length > 0) {
            console.log(`   Available blocks: ${availableBlocks.map(b => b.name).join(', ')}`);
            // In real UI, this would show block options
            this.simulateBlockStep(defenderIndex);
        } else {
            console.log(`   No blocks available - attack is unblocked`);
            this.resolveUnblockedAttack();
        }
    }

    /**
     * Get all available blocks for the defender
     */
    getAvailableBlocks(defenderIndex) {
        const defender = this.players[defenderIndex];
        const attack = this.gameState.currentAttack;
        const availableBlocks = [];

        // Check hand for block cards
        defender.hand.forEach(card => {
            const cardData = this.cardDatabase[card.id];
            if (cardData && cardData.type === 'attack' && this.isValidBlock(cardData, attack)) {
                availableBlocks.push({
                    source: 'hand',
                    card: card,
                    data: cardData,
                    type: 'attack'
                });
            }
        });

        // Check staging area for block abilities
        defender.stage.cards.forEach(card => {
            const cardData = this.cardDatabase[card.id];
            if (cardData && cardData.block && this.isValidBlock(cardData, attack)) {
                availableBlocks.push({
                    source: 'staging',
                    card: card,
                    data: cardData,
                    type: 'staging'
                });
            }
        });

        return availableBlocks;
    }

    /**
     * Check if a card can block the current attack
     */
    isValidBlock(blockData, attack) {
        // Check zone compatibility
        if (blockData.block_zone && blockData.block_zone !== 'any') {
            if (blockData.block_zone !== attack.targetZone) {
                return false;
            }
        }
        
        // Check if it's a valid block type
        return blockData.block || blockData.type === 'attack';
    }

    /**
     * Simulate the block step (in real UI, this would be player choice)
     */
    simulateBlockStep(defenderIndex) {
        const attack = this.gameState.currentAttack;
        const defender = this.players[defenderIndex];
        
        // For now, randomly decide whether to block or not
        const shouldBlock = Math.random() > 0.3; // 70% chance to block
        
        if (shouldBlock) {
            const availableBlocks = this.getAvailableBlocks(defenderIndex);
            if (availableBlocks.length > 0) {
                const chosenBlock = availableBlocks[0]; // Pick first available
                this.playBlock(defenderIndex, chosenBlock);
            } else {
                this.resolveUnblockedAttack();
            }
        } else {
            this.resolveUnblockedAttack();
        }
    }

    /**
     * Play a block
     */
    playBlock(defenderIndex, blockData) {
        const attack = this.gameState.currentAttack;
        const defender = this.players[defenderIndex];
        
        console.log(`🛡️ Player ${defenderIndex + 1} plays block: ${blockData.data.name}`);
        
        // Add to blocks list
        attack.blocks.push({
            player: defenderIndex,
            block: blockData,
            resolved: false
        });

        // Calculate block difficulty and perform control check
        this.resolveBlock(blockData);
    }

    /**
     * Resolve a block attempt
     */
    resolveBlock(blockData) {
        const attack = this.gameState.currentAttack;
        const defender = attack.defender;
        
        // THROW KEYWORD: Note that defender will take half damage even if blocked
        if (attack.hasThrow || attack.throwDamage) {
            console.log(`🤼 THROW: Defender will take half damage even if this attack is blocked`);
        }
        
        // Calculate Block Difficulty: Attack Speed + Speed Bonuses + Block Modifier + Progressive Difficulty
        const baseAttackSpeed = attack.data.speed || 0;
        const speedBonuses = (attack.speedBonus || 0);
        const totalAttackSpeed = baseAttackSpeed + speedBonuses;
        const blockModifier = blockData.data.block_modifier || 0;
        const progressiveDifficulty = this.players[defender].cardPool.cards.length;
        const blockDifficulty = totalAttackSpeed + blockModifier + progressiveDifficulty;
        
        console.log(`🛡️ Block Difficulty: ${baseAttackSpeed} (base speed) + ${speedBonuses} (bonuses) + ${blockModifier} (modifier) + ${progressiveDifficulty} (progressive) = ${blockDifficulty}`);
        
        // Perform control check for the block
        const blockCheck = this.makeControlCheck(defender, blockDifficulty);
        
        if (blockCheck.success) {
            console.log(`✅ Block successful!`);
            this.resolveBlockedAttack(blockData, blockCheck);
        } else {
            console.log(`❌ Block failed!`);
            // Handle failed block - can pay with foundations/character
            const canPayCost = this.handleFailedControlCheck(defender, blockCheck, blockData.card);
            if (canPayCost.success) {
                console.log(`✅ Block successful after committing cards!`);
                this.resolveBlockedAttack(blockData, blockCheck);
            } else {
                console.log(`❌ Block failed and cannot pay cost - attack is unblocked`);
                this.resolveUnblockedAttack();
            }
        }
    }

    /**
     * Resolve a blocked attack
     */
    resolveBlockedAttack(blockData, blockCheck) {
        const attack = this.gameState.currentAttack;
        const defender = this.players[attack.defender];
        
        console.log(`🛡️ Attack blocked by ${blockData.data.name}`);
        
        // Calculate final damage based on block value
        const blockValue = blockData.data.block || 0;
        const attackDamage = attack.finalDamage;
        
        if (blockValue >= attackDamage) {
            console.log(`   Complete block: ${blockValue} >= ${attackDamage}`);
            attack.finalDamage = 0;
            
            // THROW KEYWORD: Even if perfectly blocked, defender takes half damage rounded up
            if (attack.hasThrow || attack.throwDamage) {
                const throwDamage = Math.ceil(attackDamage / 2);
                attack.finalDamage = throwDamage;
                console.log(`🤼 THROW: Despite perfect block, defender takes ${throwDamage} damage (half of ${attackDamage} rounded up)`);
            }
        } else {
            console.log(`   Partial block: ${blockValue} < ${attackDamage}`);
            attack.finalDamage = Math.max(0, attackDamage - blockValue);
        }
        
        // Mark block as resolved
        const blockEntry = attack.blocks.find(b => b.block === blockData);
        if (blockEntry) {
            blockEntry.resolved = true;
        }
        
        // Track this blocked attack for Frenzy keyword
        this.trackBlockedAttack();
        
        // SAFE KEYWORD: Check if attack prevents reversal responses
        if (attack.hasSafe || attack.preventReversals) {
            console.log('🛡️ SAFE: This attack prevents reversal responses');
        } else {
            // Process potential reversal responses after successful block
            this.processReversalResponses(blockData);
        }
        
        // Move to Damage Step
        this.startDamageStep();
    }

    /**
     * Process reversal responses after a successful block
     */
    processReversalResponses(blockData) {
        const attack = this.gameState.currentAttack;
        const defender = attack.defender;
        
        console.log('🔄 Processing potential reversal responses...');
        
        // Check for reversal abilities in defender's response abilities
        if (this.gameState.responseAbilities) {
            const reversalResponses = this.gameState.responseAbilities.filter(response => 
                response.type === 'reversal' && 
                response.player === defender && 
                response.trigger === 'after_block_success'
            );
            
            if (reversalResponses.length > 0) {
                console.log(`🔄 Found ${reversalResponses.length} potential reversal responses`);
                // UI will handle showing reversal options to the defender
                this.uiController.showReversalOptions(reversalResponses, blockData);
            }
        }
    }

    /**
     * Track blocked attacks for Frenzy keyword
     */
    trackBlockedAttack() {
        if (!this.gameState.blockedAttacksThisTurn) {
            this.gameState.blockedAttacksThisTurn = 0;
        }
        this.gameState.blockedAttacksThisTurn++;
        
        console.log(`🌪️ FRENZY TRACKER: ${this.gameState.blockedAttacksThisTurn} attacks blocked this turn`);
    }

    /**
     * Resolve an unblocked attack
     */
    resolveUnblockedAttack() {
        const attack = this.gameState.currentAttack;
        console.log(`⚔️ Attack is unblocked - proceeding to Damage Step`);
        
        // Move to Damage Step
        this.startDamageStep();
    }

    /**
     * Start the Damage Step of the Attack Sequence
     */
    startDamageStep() {
        const attack = this.gameState.currentAttack;
        if (!attack) return;

        console.log(`💥 Starting Damage Step for ${attack.data.name}`);
        attack.phase = 'damage';
        attack.step = 'start';
        
        // DEFLECT KEYWORD: Process damage reduction responses before damage calculation
        this.processDeflectResponses();
        
        // Calculate final damage
        this.calculateFinalDamage();
    }

    /**
     * Process Deflect responses before damage calculation
     */
    processDeflectResponses() {
        const attack = this.gameState.currentAttack;
        const defender = attack.defender;
        
        console.log('🛡️ Processing potential Deflect responses...');
        
        // Check for deflect abilities in defender's response abilities
        if (this.gameState.responseAbilities) {
            const deflectResponses = this.gameState.responseAbilities.filter(response => 
                response.type === 'deflect' && 
                response.player === defender && 
                response.trigger === 'before_damage_step'
            );
            
            if (deflectResponses.length > 0) {
                console.log(`🛡️ Found ${deflectResponses.length} potential Deflect responses`);
                // UI will handle showing deflect options to the defender
                this.uiController.showDeflectOptions(deflectResponses);
            }
        }
    }

    /**
     * Execute a Deflect response - add card to card pool and reduce damage
     */
    executeDeflectResponse(deflectResponse, cardFromHand) {
        const attack = this.gameState.currentAttack;
        const defender = this.players[deflectResponse.player];
        const deflectValue = deflectResponse.value || 1;
        
        console.log(`🛡️ DEFLECT: Adding ${cardFromHand.name} to card pool and reducing damage by ${deflectValue}`);
        
        // Move card from hand to card pool
        const handIndex = defender.hand.cards.findIndex(card => card.id === cardFromHand.id);
        if (handIndex !== -1) {
            const card = defender.hand.cards.splice(handIndex, 1)[0];
            defender.cardPool.cards.push(card);
            
            // Apply damage reduction
            if (!attack.damageReductions) {
                attack.damageReductions = [];
            }
            attack.damageReductions.push({
                type: 'deflect',
                value: deflectValue,
                source: cardFromHand.name
            });
            
            console.log(`🛡️ Deflect applied: -${deflectValue} damage from ${cardFromHand.name}`);
            
            // Remove this response (only 1 deflect per attack)
            const responseIndex = this.gameState.responseAbilities.findIndex(r => r === deflectResponse);
            if (responseIndex !== -1) {
                this.gameState.responseAbilities.splice(responseIndex, 1);
            }
            
            return true;
        }
        
        return false;
    }

    /**
     * Process Echo responses after attack resolves
     */
    processEchoResponses() {
        const attack = this.gameState.currentAttack;
        const attacker = attack.attacker;
        
        console.log('🔄 Processing potential Echo responses...');
        
        // Check for echo abilities in attacker's response abilities
        if (this.gameState.responseAbilities) {
            const echoResponses = this.gameState.responseAbilities.filter(response => 
                response.type === 'echo' && 
                response.player === attacker && 
                response.trigger === 'after_attack_resolves'
            );
            
            if (echoResponses.length > 0) {
                console.log(`🔄 Found ${echoResponses.length} potential Echo responses`);
                // UI will handle showing echo options to the attacker
                this.uiController.showEchoOptions(echoResponses);
            }
        }
    }

    /**
     * Execute an Echo response - discard momentum and flip attack in card pool
     */
    executeEchoResponse(echoResponse) {
        const attack = this.gameState.currentAttack;
        const attacker = this.players[echoResponse.player];
        
        console.log(`🔄 ECHO: Player ${echoResponse.player + 1} activating Echo response`);
        
        // Check if player has momentum to discard
        if (attacker.momentum.cards.length > 0) {
            // Discard 1 momentum
            const discardedMomentum = attacker.momentum.cards.pop();
            attacker.discard.cards.push(discardedMomentum);
            console.log(`🔄 ECHO: Discarded ${discardedMomentum.name || 'momentum card'}`);
            
            // Flip the attack card in card pool (mark as face-down)
            const cardPoolIndex = attacker.cardPool.cards.findIndex(c => c.id === attack.card.id);
            if (cardPoolIndex !== -1) {
                const attackCard = attacker.cardPool.cards[cardPoolIndex];
                attackCard.faceDown = true;
                attackCard.echoFlipped = true;
                
                console.log(`🔄 ECHO: ${attack.data.name} flipped face-down in card pool`);
                console.log(`🔄 ECHO: Face-down attacks don't go to momentum when dealing damage`);
                
                // Mark attack as echo-activated
                attack.echoActivated = true;
                
                // Remove this response
                const responseIndex = this.gameState.responseAbilities.findIndex(r => r === echoResponse);
                if (responseIndex !== -1) {
                    this.gameState.responseAbilities.splice(responseIndex, 1);
                }
                
                return true;
            }
        } else {
            console.log(`🔄 ECHO: No momentum available to discard`);
        }
        
        return false;
    }

    /**
     * Calculate the final damage after all enhancements and blocks
     */
    calculateFinalDamage() {
        const attack = this.gameState.currentAttack;
        const attacker = this.players[attack.attacker];
        const defender = this.players[attack.defender];
        
        console.log(`💥 Final Damage Calculation:`);
        console.log(`   Base Damage: ${attack.data.damage || 0}`);
        console.log(`   Enhancement Bonuses: +${attack.enhancements.reduce((sum, e) => sum + (e.resolved ? 1 : 0), 0)}`);
        
        // Apply damage reductions (from Deflect, etc.)
        let totalReduction = 0;
        if (attack.damageReductions) {
            attack.damageReductions.forEach(reduction => {
                totalReduction += reduction.value;
                console.log(`   ${reduction.type.toUpperCase()} Reduction: -${reduction.value} (${reduction.source})`);
            });
        }
        
        // Update final damage with reductions
        const originalFinalDamage = attack.finalDamage;
        attack.finalDamage = Math.max(0, attack.finalDamage - totalReduction);
        
        console.log(`   Block Reduction: -${attack.data.damage - originalFinalDamage}`);
        console.log(`   Total Damage Reductions: -${totalReduction}`);
        console.log(`   Final Damage: ${attack.finalDamage}`);
        
        // Deal damage to defender
        if (attack.finalDamage > 0) {
            defender.health = Math.max(0, defender.health - attack.finalDamage);
            console.log(`💥 Player ${attack.defender + 1} takes ${attack.finalDamage} damage! Health: ${defender.health}`);
            
            // Check for game over
            if (defender.health <= 0) {
                console.log(`🎮 Game Over! Player ${attack.attacker + 1} wins!`);
                this.endGame(attack.attacker);
                return;
            }
        } else {
            console.log(`🛡️ Attack completely blocked - no damage dealt`);
        }
        
        // Complete the attack sequence
        this.completeAttackSequence();
    }

    /**
     * Complete the Attack Sequence
     */
    completeAttackSequence() {
        const attack = this.gameState.currentAttack;
        const attacker = this.players[attack.attacker];
        
        console.log(`✅ Attack Sequence completed for ${attack.data.name}`);
        
        // ECHO KEYWORD: Process Echo responses before moving to zones
        this.processEchoResponses();
        
        // Move attack card to appropriate zone (unless Echo flipped it)
        if (!attack.echoActivated) {
            if (attack.finalDamage > 0) {
                // Successful attack - move to momentum
                attacker.momentum.cards.push(attack.card);
                console.log(`   Attack moved to momentum`);
            } else {
                // Blocked attack - move to discard
                attacker.discard.cards.push(attack.card);
                console.log(`   Attack moved to discard`);
            }
        }
        
        // Remove from card pool
        const cardpoolIndex = attacker.cardPool.findIndex(c => c.id === attack.card.id);
        if (cardpoolIndex !== -1) {
            attacker.cardPool.splice(cardpoolIndex, 1);
        }
        
        // Clear attack sequence state
        this.gameState.currentAttack = null;
        
        // Trigger attack completion effects
        this.triggerStepEffects('attackCompleted', {
            attack: attack,
            attacker: attack.attacker,
            defender: attack.defender
        });
        
        // CRITICAL: Process Attack Stack - check for pending attacks
        this.processAttackStack();
        
        console.log(`🎯 Attack Sequence resolved - checking for more attacks in stack`);
        
        // Update UI after attack sequence completes
        this.updateUI();
    }

    /**
     * ATTACK STACK SYSTEM: Add attack to the stack (LIFO - Last In, First Out)
     */
    addAttackToStack(attackCard, playerIndex, targetZone = null) {
        const attackData = this.cardDatabase[attackCard.id];
        
        const stackAttack = {
            id: `stack_attack_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            card: attackCard,
            data: attackData,
            attacker: playerIndex,
            defender: 1 - playerIndex,
            targetZone: targetZone,
            timestamp: Date.now()
        };
        
        // Add to top of stack (LIFO)
        this.gameState.attackStack.push(stackAttack);
        
        console.log(`📚 ATTACK STACK: Added ${attackData.name} to stack`);
        console.log(`📚 Stack size: ${this.gameState.attackStack.length} attacks pending`);
        
        return stackAttack;
    }

    /**
     * ATTACK STACK SYSTEM: Process the next attack from the stack
     */
    processAttackStack() {
        if (this.gameState.processingAttackStack) {
            console.log('📚 ATTACK STACK: Already processing, skipping...');
            return;
        }
        
        if (this.gameState.attackStack.length === 0) {
            console.log('📚 ATTACK STACK: Empty - no more attacks to process');
            return;
        }
        
        // Get the top attack from the stack (LIFO)
        const nextAttack = this.gameState.attackStack.pop();
        
        console.log(`📚 ATTACK STACK: Processing ${nextAttack.data.name} from stack`);
        console.log(`📚 Stack size: ${this.gameState.attackStack.length} attacks remaining`);
        
        this.gameState.processingAttackStack = true;
        
        // Start the attack sequence for the stacked attack
        setTimeout(() => {
            this.startAttackSequence(nextAttack.card, nextAttack.attacker, nextAttack.targetZone);
            this.gameState.processingAttackStack = false;
        }, 500);
    }

    /**
     * ATTACK STACK SYSTEM: Handle Multiple keyword and other effects that create additional attacks
     */
    handleMultipleKeyword(attackCard, playerIndex) {
        const attackData = this.cardDatabase[attackCard.id];
        
        if (!attackData.keywords || !attackData.keywords.toLowerCase().includes('multiple')) {
            return false;
        }
        
        console.log(`🔥 MULTIPLE KEYWORD: ${attackData.name} creates additional attack!`);
        
        // Add another copy of the same attack to the stack
        const additionalAttack = {
            id: attackCard.id,
            name: attackData.name
        };
        
        this.addAttackToStack(additionalAttack, playerIndex);
        
        console.log(`🔥 MULTIPLE: Additional attack added to stack`);
        return true;
    }

    /**
     * ATTACK STACK SYSTEM: Clear all pending attacks (for game state reset)
     */
    clearAttackStack() {
        const stackSize = this.gameState.attackStack.length;
        this.gameState.attackStack = [];
        this.gameState.processingAttackStack = false;
        
        if (stackSize > 0) {
            console.log(`📚 ATTACK STACK: Cleared ${stackSize} pending attacks`);
        }
    }
    
    /**
     * Complete Stun selection and resume game
     */
    completeStunSelection(selectedFoundations) {
        const stunSelection = this.gameState.stunSelection;
        if (!stunSelection || !stunSelection.active) {
            console.error('❌ No active stun selection to complete');
            return false;
        }
        
        console.log(`✅ Completing Stun selection with ${selectedFoundations.length} foundation(s)`);
        
        // Commit the selected foundations
        selectedFoundations.forEach(foundation => {
            foundation.committed = true;
            foundation.ready = false;
            console.log(`   💳 Committed: ${foundation.name}`);
        });
        
        // Clear stun selection state
        this.gameState.stunSelection = null;
        
        // Resume the game (continue with attack sequence)
        console.log(`🔄 Game resumed after Stun effect`);
        
        // Trigger stun completion effects
        this.triggerStepEffects('stunCompleted', {
            committedFoundations: selectedFoundations,
            defender: stunSelection.defender
        });
        
        // Update UI
        this.updateUI();
        
        return true;
    }
    
    /**
     * Update the game UI
     */
    updateUI() {
        if (window.uiController && typeof window.uiController.updateDisplay === 'function') {
            window.uiController.updateDisplay();
        }
    }

    // === COMPLETE END PHASE CLEANUP SYSTEM ===

    /**
     * Complete End Phase Cleanup according to UFS rules
     * Clears card pools and moves cards to appropriate zones
     */
    endPhaseCleanup() {
        console.log(`🧹 Starting End Phase Cleanup...`);
        
        // Get active and defending players
        const activePlayerIndex = this.gameState.activePlayer;
        const defendingPlayerIndex = 1 - activePlayerIndex;
        
        console.log(`👤 Active Player: ${activePlayerIndex + 1}, Defending Player: ${defendingPlayerIndex + 1}`);
        
        // Step 1: Clear active player's card pool (right to left)
        this.clearActivePlayerCardPool(activePlayerIndex);
        
        // Step 2: Clear defending player's card pool (all to discard)
        this.clearDefendingPlayerCardPool(defendingPlayerIndex);
        
        // Step 3: Trigger end phase effects
        this.triggerPhaseEffects('endPhaseCleanup', {
            activePlayer: activePlayerIndex,
            defendingPlayer: defendingPlayerIndex
        });
        
        // Step 4: Update UI
        this.updateUI();
        
        console.log(`✅ End Phase Cleanup completed`);
    }

    /**
     * Clear the active player's card pool according to UFS rules
     * Cards are processed from right to left
     * SHIFT KEYWORD: Cards with Shift can be built transformed instead
     */
    clearActivePlayerCardPool(playerIndex) {
        const player = this.players[playerIndex];
        const cardPool = player.cardPool;
        
        console.log(`🧹 Clearing Player ${playerIndex + 1}'s card pool (${cardPool.length} cards)`);
        
        if (cardPool.length === 0) {
            console.log(`   No cards in pool to clear`);
            return;
        }
        
        // Process cards from right to left (reverse order)
        for (let i = cardPool.length - 1; i >= 0; i--) {
            const card = cardPool[i];
            const cardData = this.cardDatabase[card.id];
            
            if (!cardData) {
                console.log(`   ⚠️ Unknown card ${card.id} - moving to discard`);
                this.moveCardToZone(card, 'discard', playerIndex);
                continue;
            }
            
            console.log(`   Processing card ${i + 1}: ${cardData.name} (${cardData.type})`);
            
            // SHIFT KEYWORD: Check if card has Shift and offer transformed building option
            if (this.checkCardHasShift(card, cardData)) {
                const shiftChoice = this.offerShiftOption(card, cardData, playerIndex);
                if (shiftChoice === 'build_transformed') {
                    this.buildCardTransformed(card, cardData, playerIndex);
                    console.log(`     🔄 SHIFT: Built transformed (face-down)`);
                    continue;
                }
                // If player declined Shift, continue with normal processing
            }
            
            // Handle each card type according to UFS rules
            switch (cardData.type) {
                case 'foundation':
                    this.moveCardToZone(card, 'staging', playerIndex);
                    console.log(`     → Moved to staging area`);
                    break;
                    
                case 'asset':
                case 'backup':
                    this.moveCardToZone(card, 'assets', playerIndex);
                    console.log(`     → Moved to assets zone`);
                    break;
                    
                case 'action':
                    this.moveCardToZone(card, 'discard', playerIndex);
                    console.log(`     → Moved to discard pile`);
                    break;
                    
                case 'attack':
                    this.handleAttackCardCleanup(card, cardData, playerIndex);
                    break;
                    
                default:
                    console.log(`     ⚠️ Unknown card type - moving to discard`);
                    this.moveCardToZone(card, 'discard', playerIndex);
                    break;
            }
        }
        
        // Clear the card pool
        player.cardPool = [];
        console.log(`   ✅ Card pool cleared`);
    }

    /**
     * Check if a card has the Shift keyword
     */
    checkCardHasShift(card, cardData) {
        // Check if card is already marked with shift
        if (card.hasShift || card.shiftKeyword) {
            return true;
        }
        
        // Check if card has Shift keyword in its abilities
        if (window.generalizedCardAbilitySystem && cardData) {
            const parsedAbilities = window.generalizedCardAbilitySystem.parseCardAbilities(cardData);
            const shiftKeywords = parsedAbilities.keywords.filter(k => k.type === 'shift');
            
            if (shiftKeywords.length > 0) {
                // Mark the card for future reference
                card.hasShift = true;
                card.shiftKeyword = true;
                return true;
            }
        }
        
        return false;
    }

    /**
     * Offer Shift option to player - build transformed or normal
     */
    offerShiftOption(card, cardData, playerIndex) {
        console.log(`🔄 SHIFT: Offering transformed building option for ${cardData.name}`);
        
        // In a real implementation, this would trigger UI
        if (this.uiController && this.uiController.showShiftOption) {
            return this.uiController.showShiftOption(card, cardData, playerIndex);
        } else {
            // Fallback: simulate player choice for testing
            return this.simulateShiftChoice(card, cardData, playerIndex);
        }
    }

    /**
     * Build card transformed (face-down) using Shift
     */
    buildCardTransformed(card, cardData, playerIndex) {
        const player = this.players[playerIndex];
        
        console.log(`🔄 SHIFT: Building ${cardData.name} transformed (face-down)`);
        
        // Mark card as transformed (face-down)
        card.transformed = true;
        card.faceDown = true;
        card.shiftActivated = true;
        
        // Move to appropriate zone based on card type
        switch (cardData.type) {
            case 'foundation':
                this.moveCardToZone(card, 'staging', playerIndex);
                console.log(`     → Built transformed in staging area`);
                break;
                
            case 'asset':
            case 'backup':
                this.moveCardToZone(card, 'assets', playerIndex);
                console.log(`     → Built transformed in assets zone`);
                break;
            default:
                // For other card types, move to discard
                this.moveCardToZone(card, 'discard', playerIndex);
                console.log(`     → Built transformed in discard`);
                break;
        }
        
        // Remove card from card pool
        const poolIndex = player.cardPool.cards.findIndex(c => c.id === card.id);
        if (poolIndex !== -1) {
            player.cardPool.cards.splice(poolIndex, 1);
        }
    }

    /**
     * Simulate Shift choice for testing (when no UI available)
     */
    simulateShiftChoice(card, cardData, playerIndex) {
        // For testing, randomly choose whether to use Shift
        const useShift = Math.random() > 0.5;
        
        if (useShift) {
            console.log(`🔄 SHIFT: Player ${playerIndex + 1} chooses to build transformed`);
            return 'build_transformed';
        } else {
            console.log(`🔄 SHIFT: Player ${playerIndex + 1} chooses normal building`);
            return 'build_normal';
        }
    }

    /**
     * Handle cleanup of attack cards during end phase
     * Player chooses between momentum and discard based on damage dealt
     */
    handleAttackCardCleanup(attackCard, attackData, playerIndex) {
        const player = this.players[playerIndex];
        
        // Check if this attack dealt damage this turn
        const dealtDamage = this.checkAttackDealtDamage(attackCard, playerIndex);
        
        if (dealtDamage) {
            console.log(`     ⚔️ Attack dealt damage - player chooses destination`);
            
            // In a real UI, this would be a player choice
            // For now, we'll simulate the choice (prefer momentum for successful attacks)
            const shouldGoToMomentum = Math.random() > 0.3; // 70% chance to go to momentum
            
            if (shouldGoToMomentum) {
                this.moveCardToZone(attackCard, 'momentum', playerIndex);
                console.log(`       → Moved to momentum (successful attack)`);
            } else {
                this.moveCardToZone(attackCard, 'discard', playerIndex);
                console.log(`       → Moved to discard (player choice)`);
            }
        } else {
            console.log(`     ⚔️ Attack did not deal damage - must go to discard`);
            this.moveCardToZone(attackCard, 'discard', playerIndex);
            console.log(`       → Moved to discard (no damage dealt)`);
        }
    }

    /**
     * Check if an attack card dealt damage this turn
     */
    checkAttackDealtDamage(attackCard, playerIndex) {
        // Check if this attack was part of a completed attack sequence
        if (this.gameState.currentAttack && this.gameState.currentAttack.card.id === attackCard.id) {
            // This attack is still in progress - hasn't dealt damage yet
            return false;
        }
        
        // Check if this attack was resolved in a previous attack sequence
        // For now, we'll assume attacks that reach end phase dealt damage
        // In a more sophisticated system, we'd track damage history
        return true;
    }

    /**
     * Clear the defending player's card pool (all cards go to discard)
     */
    clearDefendingPlayerCardPool(playerIndex) {
        const player = this.players[playerIndex];
        const cardPool = player.cardPool;
        
        console.log(`🧹 Clearing Player ${playerIndex + 1}'s card pool (${cardPool.length} cards) - all to discard`);
        
        if (cardPool.length === 0) {
            console.log(`   No cards in pool to clear`);
            return;
        }
        
        // Move all cards to discard pile
        cardPool.forEach((card, index) => {
            const cardData = this.cardDatabase[card.id];
            const cardName = cardData ? cardData.name : `Unknown Card ${card.id}`;
            console.log(`   ${index + 1}: ${cardName} → discard pile`);
            this.moveCardToZone(card, 'discard', playerIndex);
        });
        
        // Clear the card pool
        player.cardPool = [];
        console.log(`   ✅ Card pool cleared`);
    }

    /**
     * Move a card to a specific zone
     */
    moveCardToZone(card, targetZone, playerIndex) {
        const player = this.players[playerIndex];
        
        switch (targetZone) {
            case 'staging':
                player.stage.cards.push(card);
                break;
            case 'assets':
                player.assets.cards.push(card);
                break;
            case 'discard':
                player.discard.cards.push(card);
                break;
            case 'momentum':
                player.momentum.cards.push(card);
                break;
            case 'removed':
                player.removed.cards.push(card);
                break;
            case 'rfg':
                player.rfg.cards.push(card);
                break;
            default:
                console.warn(`⚠️ Unknown target zone: ${targetZone} - moving to discard`);
                player.discard.cards.push(card);
                break;
        }
    }

    // === EXISTING METHODS ===

    async initializeWithDeck(deck) {
        console.log('🎮 GAME ENGINE: initializeWithDeck() method called');
        console.log('📋 Initializing game with single deck (both players will use same deck)');
        
        // STEP 1: Extract all card IDs needed for this match (using same deck for both players)
        const requiredCardIds = this.extractCardIdsFromDecks(deck, deck);
        
        // STEP 2: Load only the cards we need via the new API endpoint
        console.log('⏳ Loading only the cards needed for this match...');
        const success = await this.loadDeckSpecificCards(requiredCardIds);
        if (!success) {
            console.error('❌ Failed to load deck-specific cards, cannot initialize game');
            return;
        }

        console.log('✅ On-demand card loading complete, proceeding with initialization...');
        this.gameState.gameStarted = true;
        
        // Convert deck format and populate players
        const gameDeck = this.convertDeckToGameFormat(deck);
        
        // Set up both players with the same deck for testing
        for (let playerIndex = 0; playerIndex < 2; playerIndex++) {
            const player = this.players[playerIndex];
            
            // Set character
            if (gameDeck.character && gameDeck.character.length > 0) {
                player.character.cards = gameDeck.character;
                player.vitality = gameDeck.character[0].vitality || 20;
                player.maxVitality = player.vitality;
                player.handSize = gameDeck.character[0].hand_size || 7;
            }
            
            // Set deck - populate the UVSZone properly
            if (gameDeck.foundations && gameDeck.foundations.length > 0) {
                player.deck.cards = gameDeck.foundations;
            }
            if (gameDeck.attacks && gameDeck.attacks.length > 0) {
                player.deck.cards = player.deck.cards.concat(gameDeck.attacks);
            }
            if (gameDeck.actions && gameDeck.actions.length > 0) {
                player.deck.cards = player.deck.cards.concat(gameDeck.actions);
            }
            
            // Shuffle the deck
            player.deck.shuffle();
            
            // Draw initial hand
            player.drawCards();
        }
        
        this.updateUI();
    }

    async initializeWithBothDecks(player1Deck, player2Deck) {
        console.log('🎮 GAME ENGINE: initializeWithBothDecks() method called');
        console.log('📋 Initializing game with ON-DEMAND loading system');
        console.log('🔍 DEBUG: Starting full game initialization sequence...');
        
        // STEP 1: Extract the actual deck data from API response wrappers
        const deck1 = player1Deck.deck || player1Deck;
        const deck2 = player2Deck.deck || player2Deck;
        
        // STEP 2: Extract all card IDs needed for this match (both decks combined)
        const requiredCardIds = this.extractCardIdsFromDecks(player1Deck, player2Deck);
        
        // STEP 3: Load only the cards we need via the new API endpoint
        console.log('⏳ Loading only the cards needed for this match...');
        const success = await this.loadDeckSpecificCards(requiredCardIds);
        if (!success) {
            console.error('❌ Failed to load deck-specific cards, cannot initialize game');
            return;
        }

        console.log('✅ On-demand card loading complete, proceeding with initialization...');
        this.gameState.gameStarted = true;
        
        // Convert both decks to game format using the extracted deck data
        console.log('🔄 Converting Player 1 deck to game format...');
        const gameDeck1 = this.convertDeckToGameFormat(deck1);
        console.log('🔄 Converting Player 2 deck to game format...');
        const gameDeck2 = this.convertDeckToGameFormat(deck2);
        
        // Set up Player 1 with their deck
        console.log('👤 PLAYER 1 SETUP:');
        const player1 = this.players[0];
        if (gameDeck1.character && gameDeck1.character.length > 0) {
            console.log('   🎭 Placing Player 1 character:', gameDeck1.character[0].name);
            player1.character.cards = gameDeck1.character;
            player1.vitality = gameDeck1.character[0].vitality || 20;
            player1.maxVitality = player1.vitality;
            player1.handSize = gameDeck1.character[0].hand_size || 7;
            console.log('   ❤️ Player 1 vitality set to:', player1.vitality);
            console.log('   ✋ Player 1 hand size set to:', player1.handSize);
            
            // === INITIALIZE PLAYER 1 SYMBOL SYSTEM ===
            console.log('   🎭 Setting up Player 1 symbol system...');
            player1.setDeckPrimarySymbols(gameDeck1.character[0]);
            console.log('   ✨ Player 1 available symbols:', player1.getAvailableSymbols());
        }
        
        // Set Player 1's deck
        console.log('   🃏 Setting up Player 1 deck...');
        player1.deck.cards = []; // Ensure deck starts empty
        if (gameDeck1.foundations && gameDeck1.foundations.length > 0) {
            player1.deck.cards = player1.deck.cards.concat(gameDeck1.foundations);
            console.log('   🏠 Added', gameDeck1.foundations.length, 'foundations');
        }
        if (gameDeck1.attacks && gameDeck1.attacks.length > 0) {
            player1.deck.cards = player1.deck.cards.concat(gameDeck1.attacks);
            console.log('   ⚔️ Added', gameDeck1.attacks.length, 'attacks');
        }
        if (gameDeck1.actions && gameDeck1.actions.length > 0) {
            player1.deck.cards = player1.deck.cards.concat(gameDeck1.actions);
            console.log('   🎯 Added', gameDeck1.actions.length, 'actions');
        }
        if (gameDeck1.assets && gameDeck1.assets.length > 0) {
            player1.deck.cards = player1.deck.cards.concat(gameDeck1.assets);
            console.log('   💎 Added', gameDeck1.assets.length, 'assets');
        }
        console.log('   📚 Player 1 deck has', player1.deck.cards.length, 'cards');
        
        console.log('   🔀 Shuffling Player 1 deck...');
        player1.deck.shuffle();
        
        console.log('   ✋ Drawing Player 1 opening hand...');
        player1.drawCards();
        console.log('   ✋ Player 1 hand now has', player1.hand.cards.length, 'cards');
        
        // Set up Player 2 with their deck
        console.log('👤 PLAYER 2 SETUP:');
        const player2 = this.players[1];
        if (gameDeck2.character && gameDeck2.character.length > 0) {
            console.log('   🎭 Placing Player 2 character:', gameDeck2.character[0].name);
            player2.character.cards = gameDeck2.character;
            player2.vitality = gameDeck2.character[0].vitality || 20;
            player2.maxVitality = player2.vitality;
            player2.handSize = gameDeck2.character[0].hand_size || 7;
            console.log('   ❤️ Player 2 vitality set to:', player2.vitality);
            console.log('   ✋ Player 2 hand size set to:', player2.handSize);
            
            // === INITIALIZE PLAYER 2 SYMBOL SYSTEM ===
            console.log('   🎭 Setting up Player 2 symbol system...');
            player2.setDeckPrimarySymbols(gameDeck2.character[0]);
            console.log('   ✨ Player 2 available symbols:', player2.getAvailableSymbols());
        }
        
        // Set Player 2's deck
        console.log('   🃏 Setting up Player 2 deck...');
        player2.deck.cards = []; // Ensure deck starts empty
        if (gameDeck2.foundations && gameDeck2.foundations.length > 0) {
            player2.deck.cards = player2.deck.cards.concat(gameDeck2.foundations);
            console.log('   🏠 Added', gameDeck2.foundations.length, 'foundations');
        }
        if (gameDeck2.attacks && gameDeck2.attacks.length > 0) {
            player2.deck.cards = player2.deck.cards.concat(gameDeck2.attacks);
            console.log('   ⚔️ Added', gameDeck2.attacks.length, 'attacks');
        }
        if (gameDeck2.actions && gameDeck2.actions.length > 0) {
            player2.deck.cards = player2.deck.cards.concat(gameDeck2.actions);
            console.log('   🎯 Added', gameDeck2.actions.length, 'actions');
        }
        if (gameDeck2.assets && gameDeck2.assets.length > 0) {
            player2.deck.cards = player2.deck.cards.concat(gameDeck2.assets);
            console.log('   💎 Added', gameDeck2.assets.length, 'assets');
        }
        console.log('   📚 Player 2 deck has', player2.deck.cards.length, 'cards');
        
        console.log('   🔀 Shuffling Player 2 deck...');
        player2.deck.shuffle();
        
        console.log('   ✋ Drawing Player 2 opening hand...');
        player2.drawCards();
        console.log('   ✋ Player 2 hand now has', player2.hand.cards.length, 'cards');
        
        console.log('🔄 Updating UI...');
        this.updateUI();
        
        console.log('🎮 GAME ENGINE: initializeWithBothDecks() method completed successfully');
        console.log('🎯 Game is now ready for auto-start in 500ms...');
    }

    convertDeckToGameFormat(deck) {
        console.log('🔄 Converting deck to game format...');
        console.log('   📊 Input deck structure:', {
            character: deck.character?.length || 0,
            foundations: deck.foundations?.length || 0,
            attacks: deck.attacks?.length || 0,
            actions: deck.actions?.length || 0,
            assets: deck.assets?.length || 0
        });
        
        const gameDeck = {
            character: [],
            foundations: [],
            attacks: [],
            actions: [],
            assets: []
        };

        // Process character
        if (deck.character && deck.character.length > 0) {
            console.log('   🎭 Processing character cards...');
            gameDeck.character = deck.character.map(char => {
                // If it's just an ID, look it up in the card database
                if (typeof char === 'string' || typeof char === 'number') {
                    const cardData = this.cardDatabase[char];
                    if (cardData) {
                        console.log(`     ✅ Found character: ${cardData.name}`);
                        return {
                            ...cardData,
                            vitality: cardData.vitality || 20,
                            hand_size: cardData.hand_size || 7
                        };
                    } else {
                        console.error(`     ❌ Character card ${char} not found in database`);
                        return null;
                    }
                } else {
                    // Already a full card object, just ensure vitality and hand_size
                    return {
                        ...char,
                        vitality: char.vitality || 20,
                        hand_size: char.hand_size || 7
                    };
                }
            }).filter(char => char !== null);
        }

        // Process all card types
        ['foundations', 'attacks', 'actions', 'assets'].forEach(type => {
            if (deck[type] && deck[type].length > 0) {
                console.log(`   🃏 Processing ${type} cards (${deck[type].length} cards)...`);
                const processedCards = [];
                
                deck[type].forEach((card, index) => {
                    // If it's just an ID, look it up in the card database
                    if (typeof card === 'string' || typeof card === 'number') {
                        const cardData = this.cardDatabase[card];
                        if (cardData) {
                            processedCards.push({
                                ...cardData,
                                id: cardData.id,
                                image_url: cardData.image_url || cardData.image
                            });
                            console.log(`     ✅ ${index + 1}/${deck[type].length}: Found ${cardData.name}`);
                        } else {
                            console.error(`     ❌ ${index + 1}/${deck[type].length}: Card ${card} not found in database`);
                        }
                    } else {
                        // Already a full card object
                        processedCards.push({
                            ...card,
                            id: card.id || card.card_id,
                            image_url: card.image_url || card.image
                        });
                        console.log(`     ✅ ${index + 1}/${deck[type].length}: Using full card data for ${card.name}`);
                    }
                });
                
                gameDeck[type] = processedCards;
                console.log(`     📊 ${type}: ${processedCards.length}/${deck[type].length} cards successfully processed`);
            }
        });

        console.log('✅ Deck conversion complete:', {
            character: gameDeck.character.length,
            foundations: gameDeck.foundations.length,
            attacks: gameDeck.attacks.length,
            actions: gameDeck.actions.length,
            assets: gameDeck.assets.length
        });

        return gameDeck;
    }

    updateUI() {
        if (window.updateGameDisplay) {
            window.updateGameDisplay();
        }
    }

    // === TURN AND PHASE MANAGER ===
    
    /**
     * Initialize the turn and phase management system
     */
    initializeTurnPhaseManager() {
        console.log('🎮 Initializing Turn and Phase Manager...');
        
        // Set up phase definitions
        this.phaseDefinitions = {
            ready: {
                name: 'Ready Phase',
                steps: ['ready', 'review', 'draw'],
                description: 'Prepare for the turn ahead',
                legalActions: ['ready_cards', 'review_hand', 'draw_cards', 'play_foundations', 'play_assets', 'play_card'],
                requiredActions: ['ready_cards', 'draw_cards'],
                autoAdvance: false
            },
            combat: {
                name: 'Combat Phase',
                steps: ['enhance', 'attack', 'block', 'resolve'],
                description: 'Engage in combat with opponents',
                legalActions: ['enhance_attacks', 'declare_attacks', 'declare_blocks', 'resolve_combat', 'play_card'],
                requiredActions: [],
                autoAdvance: false
            },
            end: {
                name: 'End Phase',
                steps: ['cleanup', 'discard'],
                description: 'Clean up and prepare for next turn',
                legalActions: ['discard_excess', 'trigger_end_effects', 'clear_temporary_effects', 'play_card'],
                requiredActions: ['discard_excess'],
                autoAdvance: false
            }
        };
        
        // Set up step definitions
        this.stepDefinitions = {
            ready: {
                name: 'Ready Step',
                description: 'Ready all committed cards',
                legalActions: ['ready_cards', 'trigger_ready_effects'],
                requiredActions: ['ready_cards'],
                autoAdvance: true
            },
            review: {
                name: 'Review Step',
                description: 'Review hand and plan strategy',
                legalActions: ['review_hand', 'plan_strategy', 'play_card'],
                requiredActions: [],
                autoAdvance: true
            },
            draw: {
                name: 'Draw Step',
                description: 'Draw cards for the turn',
                legalActions: ['draw_cards', 'trigger_draw_effects'],
                requiredActions: ['draw_cards'],
                autoAdvance: true
            },
            enhance: {
                name: 'Enhance Step',
                description: 'Enhance attacks with cards',
                legalActions: ['enhance_attacks', 'play_enhance_cards', 'play_card'],
                requiredActions: [],
                autoAdvance: false
            },
            attack: {
                name: 'Attack Step',
                description: 'Declare attacks',
                legalActions: ['declare_attacks', 'trigger_attack_effects', 'play_card'],
                requiredActions: [],
                autoAdvance: false
            },
            block: {
                name: 'Block Step',
                description: 'Declare blocks',
                legalActions: ['declare_blocks', 'trigger_block_effects', 'play_card'],
                requiredActions: [],
                autoAdvance: false
            },
            resolve: {
                name: 'Resolve Step',
                description: 'Resolve combat damage',
                legalActions: ['resolve_damage', 'trigger_resolve_effects', 'play_card'],
                requiredActions: ['resolve_damage'],
                autoAdvance: false
            },
            cleanup: {
                name: 'Cleanup Step',
                description: 'Clean up temporary effects',
                legalActions: ['clear_temporary_effects', 'trigger_cleanup_effects', 'play_card'],
                requiredActions: [],
                autoAdvance: true
            },
            discard: {
                name: 'Discard Step',
                description: 'Discard excess cards',
                legalActions: ['discard_excess', 'trigger_discard_effects', 'play_card'],
                requiredActions: ['discard_excess'],
                autoAdvance: true
            }
        };
        
        console.log('✅ Turn and Phase Manager initialized');
    }
    
    /**
     * Initialize character ability integration
     */
    initializeCharacterAbilities() {
        console.log('🎭 Initializing Character Ability Integration...');
        
        // Make this non-blocking - just check once and continue
        if (window.characterAbilityIntegration) {
            console.log('✅ Character Ability Integration ready!');
            // Character integration is ready for use
        } else {
            console.log('⚠️ Character Ability Integration not found - continuing without it');
        }
    }
    
    // Removed Sogetsu test methods - no longer needed for testing
    
    /**
     * Initialize generalized card ability system
     */
    initializeGeneralizedCardAbilities() {
        console.log('🎭 Initializing Generalized Card Ability System...');
        
        // Wait for generalized card ability system to be ready
        const checkReady = () => {
            if (window.generalizedCardAbilitySystem) {
                console.log('✅ Generalized Card Ability System ready!');
                
                // Test with sample cards
                this.testGeneralizedCardAbilities();
                
                return true;
            } else {
                console.log('⏳ Waiting for Generalized Card Ability System...');
                setTimeout(checkReady, 100);
                return false;
            }
        };
        
        checkReady();
    }
    
    /**
     * Test generalized card abilities
     */
    testGeneralizedCardAbilities() {
        console.log('🧪 Testing Generalized Card Abilities...');
        
        if (window.generalizedCardAbilitySystem) {
            // Test with sample cards from different types
            this.testAttackCardAbilities();
            this.testFoundationCardAbilities();
            this.testAssetCardAbilities();
            this.testActionCardAbilities();
        }
    }
    
    /**
     * Test Attack card abilities
     */
    testAttackCardAbilities() {
        console.log('⚔️ Testing Attack Card Abilities...');
        
        const sampleAttack = {
            id: 'test_attack_1',
            name: 'Test Attack',
            type: 'Attack',
            text: 'E: This attack gets +2 damage.\nR: After this attack deals damage, draw 1 card.',
            attack_zone: 'mid',
            damage: 5,
            speed: 3
        };
        
        const abilities = window.generalizedCardAbilitySystem.parseCardAbilities(sampleAttack);
        console.log('📋 Attack abilities parsed:', abilities);
    }
    
    /**
     * Test Foundation card abilities
     */
    testFoundationCardAbilities() {
        console.log('🏗️ Testing Foundation Card Abilities...');
        
        const sampleFoundation = {
            id: 'test_foundation_1',
            name: 'Test Foundation',
            type: 'Foundation',
            text: 'F Commit 2 foundations: Draw 1 card.\nE: Your attacks get +1 damage this turn.',
            block_zone: 'mid',
            block_modifier: 2
        };
        
        const abilities = window.generalizedCardAbilitySystem.parseCardAbilities(sampleFoundation);
        console.log('📋 Foundation abilities parsed:', abilities);
    }
    
    /**
     * Test Asset card abilities
     */
    testAssetCardAbilities() {
        console.log('🎒 Testing Asset Card Abilities...');
        
        const sampleAsset = {
            id: 'test_asset_1',
            name: 'Test Asset',
            type: 'Asset',
            text: 'F: Add 1 card from your discard to your hand.\nR: After you play an attack, this card gets +1 counter.',
            keywords: 'Item'
        };
        
        const abilities = window.generalizedCardAbilitySystem.parseCardAbilities(sampleAsset);
        console.log('📋 Asset abilities parsed:', abilities);
    }
    
    /**
     * Test Action card abilities
     */
    testActionCardAbilities() {
        console.log('🎬 Testing Action Card Abilities...');
        
        const sampleAction = {
            id: 'test_action_1',
            name: 'Test Action',
            type: 'Action',
            text: 'F: Your opponent discards 1 card.\nE: This attack gets +3 speed.\nR: After an attack is blocked, negate the block.',
            keywords: 'Combo'
        };
        
        const abilities = window.generalizedCardAbilitySystem.parseCardAbilities(sampleAction);
                console.log('📋 Action abilities parsed:', abilities);
    }
    
    /**
     * Start a new turn
     */
    startNewTurn() {
        const currentPlayer = this.gameState.activePlayer;
        const nextPlayer = (currentPlayer + 1) % 2;
        
        console.log(`🔄 Starting Turn ${this.gameState.gameFlow.turnNumber} for Player ${nextPlayer + 1}`);
        
        // Update turn state
        this.gameState.activePlayer = nextPlayer;
        this.gameState.gameFlow.currentTurnPlayer = nextPlayer;
        this.gameState.gameFlow.turnNumber++;
        this.gameState.gameFlow.phaseNumber = 1;
        this.gameState.gameFlow.stepNumber = 1;
        
        // Reset phase state
        this.gameState.turnPhase.currentPhase = 'ready';
        this.gameState.turnPhase.currentStep = 'ready';
        this.gameState.turnPhase.phaseCompleted = false;
        this.gameState.turnPhase.stepCompleted = false;
        this.gameState.turnPhase.priorityPlayer = nextPlayer;
        this.gameState.turnPhase.responseWindow = false;
        this.gameState.turnPhase.canPassPriority = false;
        this.gameState.turnPhase.phaseActions = [];
        this.gameState.turnPhase.stepActions = [];
        
        // Clear temporary effects
        this.clearTemporaryEffects();
        
        // Trigger start of turn effects
        this.triggerPhaseEffects('startOfTurn', nextPlayer);
        
        // Start with Ready Phase
        this.startPhase('ready');
        
        return nextPlayer;
    }
    
    /**
     * Start a new phase
     */
    startPhase(phaseName) {
        if (!this.phaseDefinitions[phaseName]) {
            console.error(`❌ Invalid phase: ${phaseName}`);
            return false;
        }
        
        console.log(`🎯 Starting ${this.phaseDefinitions[phaseName].name}`);
        
        // Update phase state
        this.gameState.turnPhase.currentPhase = phaseName;
        this.gameState.turnPhase.currentStep = this.phaseDefinitions[phaseName].steps[0];
        this.gameState.turnPhase.phaseCompleted = false;
        this.gameState.turnPhase.stepCompleted = false;
        this.gameState.turnPhase.phaseActions = [];
        this.gameState.turnPhase.legalActions = this.phaseDefinitions[phaseName].legalActions;
        
        // Reset step state
        this.gameState.gameFlow.stepNumber = 1;
        
        // Trigger phase start effects
        this.triggerPhaseEffects('phaseStart', phaseName);
        
        // Start first step
        this.startStep(this.gameState.turnPhase.currentStep);
        
        return true;
    }
    
    /**
     * Start a new step
     */
    startStep(stepName) {
        if (!this.stepDefinitions[stepName]) {
            console.error(`❌ Invalid step: ${stepName}`);
            return false;
        }
        
        console.log(`📋 Starting ${this.stepDefinitions[stepName].name}`);
        
        // Update step state
        this.gameState.turnPhase.currentStep = stepName;
        this.gameState.turnPhase.stepCompleted = false;
        this.gameState.turnPhase.stepActions = [];
        this.gameState.turnPhase.legalActions = this.stepDefinitions[stepName].legalActions;
        
        // Trigger step start effects
        this.triggerStepEffects('stepStart', stepName);
        
        // Check if step can auto-advance
        if (this.stepDefinitions[stepName].autoAdvance) {
            this.autoAdvanceStep();
        }
        
        return true;
    }
    
    /**
     * Complete the current step
     */
    completeStep() {
        const currentStep = this.gameState.turnPhase.currentStep;
        const currentPhase = this.gameState.turnPhase.currentPhase;
        
        console.log(`✅ Completing ${this.stepDefinitions[currentStep].name}`);
        
        // Mark step as completed
        this.gameState.turnPhase.stepCompleted = true;
        this.gameState.turnPhase.stepActions = [];
        
        // Trigger step completion effects
        this.triggerStepEffects('stepComplete', currentStep);
        
        // Check if we can advance to next step
        const phaseSteps = this.phaseDefinitions[currentPhase].steps;
        const currentStepIndex = phaseSteps.indexOf(currentStep);
        const nextStepIndex = currentStepIndex + 1;
        
        if (nextStepIndex < phaseSteps.length) {
            // Move to next step
            this.startStep(phaseSteps[nextStepIndex]);
        } else {
            // Phase complete, move to next phase
            this.completePhase();
        }
        
        return true;
    }
    
    /**
     * Complete the current phase
     */
    completePhase() {
        const currentPhase = this.gameState.turnPhase.currentPhase;
        
        console.log(`🎯 Completing ${this.phaseDefinitions[currentPhase].name}`);
        
        // Mark phase as completed
        this.gameState.turnPhase.phaseCompleted = true;
        this.gameState.turnPhase.phaseActions = [];
        
        // Trigger phase completion effects
        this.triggerPhaseEffects('phaseComplete', currentPhase);
        
        // Determine next phase
        const phaseOrder = ['ready', 'combat', 'end'];
        const currentPhaseIndex = phaseOrder.indexOf(currentPhase);
        const nextPhaseIndex = currentPhaseIndex + 1;
        
        if (nextPhaseIndex < phaseOrder.length) {
            // Move to next phase
            this.startPhase(phaseOrder[nextPhaseIndex]);
        } else {
            // Turn complete, start next turn
            this.completeTurn();
        }
        
        return true;
    }
    
    /**
     * Complete the current turn
     */
    completeTurn() {
        console.log(`🔄 Completing Turn ${this.gameState.gameFlow.turnNumber - 1}`);
        
        // Trigger turn completion effects
        this.triggerPhaseEffects('turnComplete', this.gameState.activePlayer);
        
        // Check win conditions
        if (this.checkWinConditions()) {
            return;
        }
        
        // Start next turn
        this.startNewTurn();
    }
    
    /**
     * Auto-advance step if conditions are met
     */
    autoAdvanceStep() {
        const currentStep = this.gameState.turnPhase.currentStep;
        const stepDef = this.stepDefinitions[currentStep];
        
        if (stepDef.autoAdvance) {
            // Check if required actions are completed
            const requiredActions = stepDef.requiredActions || [];
            const completedActions = this.gameState.turnPhase.stepActions.filter(action => 
                requiredActions.includes(action.type)
            );
            
            if (completedActions.length >= requiredActions.length) {
                console.log(`🔄 Auto-advancing ${stepDef.name}`);
                setTimeout(() => this.completeStep(), 1000);
            }
        }
    }
    
    /**
     * Check if an action is legal in the current phase/step
     */
    isActionLegal(actionType) {
        const currentPhase = this.gameState.turnPhase.currentPhase;
        const currentStep = this.gameState.turnPhase.currentStep;
        
        // Check phase-level legality
        const phaseLegal = this.phaseDefinitions[currentPhase].legalActions.includes(actionType);
        
        // Check step-level legality
        const stepLegal = this.stepDefinitions[currentStep].legalActions.includes(actionType);
        
        return phaseLegal && stepLegal;
    }
    
    /**
     * Execute a legal action
     */
    executeAction(actionType, actionData = {}) {
        if (!this.isActionLegal(actionType)) {
            console.error(`❌ Action ${actionType} is not legal in current phase/step`);
            return false;
        }
        
        console.log(`✅ Executing action: ${actionType}`, actionData);
        
        // Record the action
        const action = {
            type: actionType,
            data: actionData,
            timestamp: Date.now(),
            player: this.gameState.activePlayer
        };
        
        this.gameState.turnPhase.phaseActions.push(action);
        this.gameState.turnPhase.stepActions.push(action);
        
        // Execute the action logic
        const result = this.performAction(actionType, actionData);
        
        // Check if step/phase can advance
        this.checkAdvancementConditions();
        
        return result;
    }
    
    /**
     * Perform the actual action logic
     */
    performAction(actionType, actionData) {
        switch (actionType) {
            case 'ready_cards':
                return this.readyCards(actionData.playerIndex);
                
            case 'draw_cards':
                return this.drawCards(actionData.playerIndex, actionData.count);
                
            case 'play_card':
                return this.playCard(actionData.card, actionData.playerIndex, actionData.zone);
                
            case 'play_foundations':
                return this.playFoundation(actionData.playerIndex, actionData.card, actionData.zone);
                
            case 'play_assets':
                return this.playAsset(actionData.playerIndex, actionData.card, actionData.zone);
                
            case 'enhance_attacks':
                return this.enhanceAttack(actionData.playerIndex, actionData.attack, actionData.enhancement);
                
            case 'declare_attacks':
                return this.declareAttack(actionData.playerIndex, actionData.attack, actionData.target);
                
            case 'declare_blocks':
                return this.declareBlock(actionData.playerIndex, actionData.block, actionData.attack);
                
            case 'resolve_damage':
                return this.resolveDamage(actionData.playerIndex, actionData.attack, actionData.block);
                
            case 'discard_excess':
                return this.discardExcess(actionData.playerIndex);
                
            default:
                console.warn(`⚠️ Unknown action type: ${actionType}`);
                return false;
        }
    }
    
    /**
     * End the current turn - distribute card pool and switch players
     */
    endTurn() {
        console.log('🔚 === END TURN PROCESSING ===');
        
        const activePlayer = this.gameState.activePlayer;
        const defendingPlayer = (activePlayer + 1) % 2;
        
        console.log(`🎯 Processing end turn for Player ${activePlayer + 1}`);
        
        // Step 1: Distribute active player's card pool
        this.distributeCardPool(activePlayer);
        
        // Step 2: Clear defending player's card pool to discard
        const defendingPlayerCards = this.players[defendingPlayer].cardPool.cards;
        if (defendingPlayerCards.length > 0) {
            this.players[defendingPlayer].discard.cards.push(...defendingPlayerCards);
            this.players[defendingPlayer].cardPool.cards = [];
            console.log(`🗑️ Defending player's card pool cleared: ${defendingPlayerCards.length} cards to discard`);
        }
        
        // Step 3: Process end phase effects
        this.processEndPhaseEffects();
        
        // Step 4: Check hand size limits
        this.checkHandSizeLimits();
        
        // Step 5: Switch to next player and start ready phase
        this.nextTurn();
        
        console.log('✅ End turn processing complete');
    }
    
    /**
     * Distribute cards from card pool to their proper zones
     */
    distributeCardPool(playerIndex) {
        console.log(`📋 === DISTRIBUTING CARD POOL FOR PLAYER ${playerIndex + 1} ===`);
        
        const player = this.players[playerIndex];
        const cardPool = player.cardPool.cards;
        
        if (cardPool.length === 0) {
            console.log('📋 Card pool is empty - nothing to distribute');
            return;
        }
        
        console.log(`📋 Distributing ${cardPool.length} cards from card pool...`);
        
        cardPool.forEach(card => {
            const cardData = this.cardDatabase[card.id];
            const cardType = cardData.card_type || cardData.type;
            
            console.log(`🃏 Processing: ${cardData.name} (${cardType})`);
            
            switch (cardType) {
                case 'Foundation':
                    // Foundations go to foundations zone (committed)
                    player.foundations.cards.push(card);
                    console.log(`🏗️ ${cardData.name} → Foundations zone`);
                    break;
                    
                case 'Asset':
                    // Assets go to assets zone (staged)
                    player.assets.cards.push(card);
                    console.log(`💎 ${cardData.name} → Assets zone`);
                    break;
                    
                case 'Attack':
                case 'Action':
                    // Attacks and Actions go to discard pile
                    player.discard.cards.push(card);
                    console.log(`🗑️ ${cardData.name} → Discard pile`);
                    break;
                    
                default:
                    // Unknown cards go to discard
                    player.discard.cards.push(card);
                    console.log(`❓ ${cardData.name} (unknown type) → Discard pile`);
                    break;
            }
        });
        
        // Clear the card pool
        player.cardPool.cards = [];
        console.log('✅ Card pool distribution complete');
    }
    
    /**
     * Process end phase effects
     */
    processEndPhaseEffects() {
        console.log('🎭 Processing end phase effects...');
        // TODO: Implement specific end phase effect processing
        // This would handle cards with "At end of turn" abilities
    }
    
    /**
     * Check and enforce hand size limits
     */
    checkHandSizeLimits() {
        console.log('✋ Checking hand size limits...');
        
        this.players.forEach((player, index) => {
            const character = player.character.cards[0];
            const characterData = this.cardDatabase[character.id];
            const handSizeLimit = characterData.hand_size || 7;
            
            if (player.hand.cards.length > handSizeLimit) {
                const excess = player.hand.cards.length - handSizeLimit;
                console.log(`⚠️ Player ${index + 1} has ${excess} excess cards`);
                
                // For now, discard excess cards automatically
                // TODO: Let player choose which cards to discard
                for (let i = 0; i < excess; i++) {
                    if (player.hand.cards.length > 0) {
                        const discardedCard = player.hand.cards.shift();
                        player.discard.cards.push(discardedCard);
                        console.log(`🗑️ Auto-discarded excess card: ${this.cardDatabase[discardedCard.id].name}`);
                    }
                }
            }
        });
    }
    
    
    /**
     * Ready all committed cards for a player
     */
    readyAllCards(playerIndex) {
        console.log(`🔄 Readying all cards for Player ${playerIndex + 1}`);
        
        const player = this.players[playerIndex];
        
        // Ready foundations (remove committed state)
        player.foundations.cards.forEach(card => {
            if (card.committed) {
                card.committed = false;
                console.log(`🔄 Readied foundation: ${this.cardDatabase[card.id].name}`);
            }
        });
        
        // Ready assets (remove committed state)
        player.assets.cards.forEach(card => {
            if (card.committed) {
                card.committed = false;
                console.log(`🔄 Readied asset: ${this.cardDatabase[card.id].name}`);
            }
        });
    }
    
    /**
     * Draw cards to hand size
     */
    drawToHandSize(playerIndex) {
        const player = this.players[playerIndex];
        const character = player.character.cards[0];
        const characterData = this.cardDatabase[character.id];
        const targetHandSize = characterData.hand_size || 7;
        const currentHandSize = player.hand.cards.length;
        
        if (currentHandSize < targetHandSize) {
            const cardsToDraw = targetHandSize - currentHandSize;
            console.log(`✋ Drawing ${cardsToDraw} cards to reach hand size of ${targetHandSize}`);
            
            for (let i = 0; i < cardsToDraw; i++) {
                if (player.deck.cards.length > 0) {
                    const drawnCard = player.deck.cards.pop();
                    player.hand.cards.push(drawnCard);
                    console.log(`📤 Drew: ${this.cardDatabase[drawnCard.id].name}`);
                } else {
                    console.log('⚠️ No more cards in deck to draw');
                    break;
                }
            }
        }
    }

    /**
     * Check if conditions are met to advance phases/steps
     */
    checkAdvancementConditions() {
        const currentPhase = this.gameState.turnPhase.currentPhase;
        const currentStep = this.gameState.turnPhase.currentStep;
        
        // Check step advancement
        const stepDef = this.stepDefinitions[currentStep];
        if (stepDef.requiredActions) {
            const completedActions = this.gameState.turnPhase.stepActions.filter(action => 
                stepDef.requiredActions.includes(action.type)
            );
            
            if (completedActions.length >= stepDef.requiredActions.length) {
                this.gameState.gameFlow.canAdvanceStep = true;
            }
        }
        
        // Check phase advancement
        const phaseDef = this.phaseDefinitions[currentPhase];
        if (phaseDef.requiredActions) {
            const completedActions = this.gameState.turnPhase.phaseActions.filter(action => 
                phaseDef.requiredActions.includes(action.type)
            );
            
            if (completedActions.length >= phaseDef.requiredActions.length) {
                this.gameState.gameFlow.canAdvancePhase = true;
            }
        }
    }
    
    /**
     * Trigger effects for a specific phase event
     */
    triggerPhaseEffects(eventType, eventData) {
        console.log(`🎭 Triggering phase effects: ${eventType}`, eventData);
        
        // Trigger universal ability system effects if available
        if (window.UNIVERSAL_ABILITY_SYSTEM) {
            window.UNIVERSAL_ABILITY_SYSTEM.triggerPhaseEffects(eventType, eventData, this.gameState);
        }
        
        // Trigger local phase effects
        this.gameState.turnPhase.phaseEffects.forEach(effect => {
            if (effect.trigger === eventType) {
                this.executeEffect(effect, eventData);
            }
        });
    }
    
    /**
     * Trigger effects for a specific step event
     */
    triggerStepEffects(eventType, eventData) {
        console.log(`🎭 Triggering step effects: ${eventType}`, eventData);
        
        // Trigger universal ability system effects if available
        if (window.UNIVERSAL_ABILITY_SYSTEM) {
            window.UNIVERSAL_ABILITY_SYSTEM.triggerStepEffects(eventType, eventData, this.gameState);
        }
        
        // Trigger local step effects
        this.gameState.turnPhase.stepEffects.forEach(effect => {
            if (effect.trigger === eventType) {
                this.executeEffect(effect, eventData);
            }
        });
    }
    
    /**
     * Execute an effect
     */
    executeEffect(effect, context) {
        try {
            console.log(`✨ Executing effect: ${effect.name}`, effect, context);
            
            // Execute the effect logic
            if (effect.execute && typeof effect.execute === 'function') {
                effect.execute(this, context);
            }
            
            // Apply the effect to the game state
            this.applyEffect(effect, context);
            
        } catch (error) {
            console.error(`❌ Error executing effect ${effect.name}:`, error);
        }
    }
    
    /**
     * Apply an effect to the game state
     */
    applyEffect(effect, context) {
        // Apply effect modifications to game state
        if (effect.modifications) {
            effect.modifications.forEach(mod => {
                this.applyModification(mod, context);
            });
        }
        
        // Record the effect execution
        this.gameState.turnPhase.phaseEffects.push({
            ...effect,
            executedAt: Date.now(),
            context: context
        });
    }
    
    /**
     * Apply a modification to the game state
     */
    applyModification(modification, context) {
        // Apply the modification based on type
        switch (modification.type) {
            case 'set_value':
                this.setGameStateValue(modification.path, modification.value);
                break;
                
            case 'modify_value':
                this.modifyGameStateValue(modification.path, modification.operation, modification.value);
                break;
                
            case 'add_to_array':
                this.addToGameStateArray(modification.path, modification.value);
                break;
                
            case 'remove_from_array':
                this.removeFromGameStateArray(modification.path, modification.value);
                break;
                
            default:
                console.warn(`⚠️ Unknown modification type: ${modification.type}`);
        }
    }
    
    /**
     * Utility methods for modifying game state
     */
    setGameStateValue(path, value) {
        const keys = path.split('.');
        let current = this.gameState;
        
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]] = value;
    }
    
    modifyGameStateValue(path, operation, value) {
        const keys = path.split('.');
        let current = this.gameState;
        
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
        }
        
        const key = keys[keys.length - 1];
        switch (operation) {
            case 'add':
                current[key] += value;
                break;
            case 'subtract':
                current[key] -= value;
                break;
            case 'multiply':
                current[key] *= value;
                break;
            case 'divide':
                current[key] /= value;
                break;
            default:
                console.warn(`⚠️ Unknown operation: ${operation}`);
        }
    }
    
    addToGameStateArray(path, value) {
        const keys = path.split('.');
        let current = this.gameState;
        
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
        }
        
        current[keys[keys.length - 1]].push(value);
    }
    
    removeFromGameStateArray(path, value) {
        const keys = path.split('.');
        let current = this.gameState;
        
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
        }
        
        const key = keys[keys.length - 1];
        const index = current[key].indexOf(value);
        if (index > -1) {
            current[key].splice(index, 1);
        }
    }
    
    /**
     * Clear temporary effects at end of turn
     */
    clearTemporaryEffects() {
        console.log('🧹 Clearing temporary effects');
        
        // Clear temporary phase and step effects
        this.gameState.turnPhase.phaseEffects = this.gameState.turnPhase.phaseEffects.filter(
            effect => !effect.temporary
        );
        this.gameState.turnPhase.stepEffects = this.gameState.turnPhase.stepEffects.filter(
            effect => !effect.temporary
        );
        
        // Clear temporary card states
        Object.keys(this.gameState.cardStates).forEach(cardId => {
            if (this.gameState.cardStates[cardId].temporary) {
                delete this.gameState.cardStates[cardId];
            }
        });
        
        // Reset priority
        this.gameState.turnPhase.priorityPlayer = this.gameState.activePlayer;
        this.gameState.turnPhase.responseWindow = false;
        this.gameState.turnPhase.canPassPriority = false;
    }
    
    /**
     * Check win conditions
     */
    checkWinConditions() {
        // Check for 0 vitality
        this.players.forEach((player, index) => {
            if (player.health <= 0) {
                console.log(`🏆 Player ${(index + 1) % 2 + 1} wins! Player ${index + 1} has 0 vitality.`);
                this.endGame((index + 1) % 2);
                return true;
            }
        });
        
        // Check for deck out
        this.players.forEach((player, index) => {
            if (player.deck.length === 0) {
                console.log(`🏆 Player ${(index + 1) % 2 + 1} wins! Player ${index + 1} has no cards left.`);
                this.endGame((index + 1) % 2);
                return true;
            }
        });
        
        return false;
    }
    
    /**
     * Handle failed card play (control check failed and can't pay cost)
     */
    handleFailedCardPlay(playerIndex, card, reason) {
        const player = this.players[playerIndex];
        const cardData = this.cardDatabase[card.id];
        
        console.log(`❌ Card play failed: ${cardData.name}`);
        console.log(`   Reason: ${reason}`);
        console.log(`   Moving card to discard pile...`);
        
        // Remove card from hand
        const handIndex = player.hand.findIndex(c => c.id === card.id);
        if (handIndex !== -1) {
            player.hand.splice(handIndex, 1);
        }
        
        // Add card to discard pile
        player.discard.cards.push(card);
        
        console.log(`✅ ${cardData.name} moved to discard pile`);
        
        // Trigger failed play effects
        this.triggerStepEffects('cardPlayFailed', { 
            playerIndex, 
            player, 
            card, 
            reason 
        });
        
        return false;
    }
    
    /**
     * === SYMBOL SYSTEM UTILITIES ===
     */
    
    /**
     * Add attuned symbols to a player (modern UVS mechanic)
     */
    addAttunedSymbols(playerIndex, symbols) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        player.addAttunedSymbols(symbols);
        console.log(`✨ Player ${playerIndex + 1} attuned symbols updated:`, player.getAvailableSymbols());
        return true;
    }
    
    /**
     * Get all available symbols for a player
     */
    getPlayerSymbols(playerIndex) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return [];
        }
        
        return {
            primarySymbols: player.deckPrimarySymbols,
            characterSymbols: player.characterSymbols,
            attunedSymbols: player.attunedSymbols,
            allAvailable: player.getAvailableSymbols()
        };
    }
    
    /**
     * Test symbol validation for a specific card
     */
    testSymbolValidation(playerIndex, cardData) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return null;
        }
        
        if (!cardData) {
            console.error(`❌ No card data provided`);
            return null;
        }
        
        console.log(`🧪 Testing symbol validation for ${cardData.name}:`);
        console.log(`   Card symbols: ${cardData.symbols ? cardData.symbols.join(', ') : 'None'}`);
        console.log(`   Player available symbols: ${player.getAvailableSymbols().join(', ')}`);
        
        const result = player.canPlayCardBySymbols(cardData);
        console.log(`   Result: ${result.canPlay ? '✅ CAN PLAY' : '❌ CANNOT PLAY'}`);
        console.log(`   Reason: ${result.reason}`);
        
        return result;
    }
    
    /**
     * End the game
     */
    endGame(winnerIndex) {
        console.log(`🎮 Game Over! Player ${winnerIndex + 1} wins!`);
        
        this.gameState.gameStarted = false;
        this.gameState.phase = 'game_over';
        this.gameState.step = 'winner_declared';
        
        // Trigger game end effects
        this.triggerPhaseEffects('gameEnd', { winner: winnerIndex });
        
        // Notify UI
        if (window.uiController) {
            window.uiController.showGameOver(winnerIndex);
        }
    }
    
    // === ACTION IMPLEMENTATION METHODS ===
    
    /**
     * Ready all committed cards for a player
     */
    readyCards(playerIndex) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        console.log(`🔄 Ready cards for Player ${playerIndex + 1}`);
        
        // Ready all committed cards in zones
        ['character', 'foundations', 'assets'].forEach(zoneType => {
            const zone = player.zones[zoneType];
            if (zone && zone.cards) {
                zone.cards.forEach(card => {
                    if (card.committed) {
                        card.committed = false;
                        card.ready = true;
                        console.log(`✅ Ready: ${card.name}`);
                    }
                });
            }
        });
        
        // Trigger ready effects
        this.triggerStepEffects('cardsReady', { playerIndex, player });
        
        return true;
    }
    
    /**
     * Draw cards for a player
     */
    drawCards(playerIndex, count = 1) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        console.log(`📚 Drawing ${count} cards for Player ${playerIndex + 1}`);
        
        const drawnCards = [];
        for (let i = 0; i < count; i++) {
            if (player.deck.length > 0) {
                const card = player.deck.pop();
                player.hand.push(card);
                drawnCards.push(card);
                console.log(`✅ Drew: ${card.name}`);
            } else {
                console.warn(`⚠️ Player ${playerIndex + 1} has no cards left to draw`);
                break;
            }
        }
        
        // Trigger draw effects
        this.triggerStepEffects('cardsDrawn', { 
            playerIndex, 
            player, 
            count: drawnCards.length,
            cards: drawnCards 
        });
        
        return drawnCards;
    }
    
    /**
     * Play a foundation card
     */
    playFoundation(playerIndex, card, zone = 'foundations') {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!card) {
            console.error(`❌ No card provided to play`);
            return false;
        }
        
        console.log(`🏗️ Playing foundation: ${card.name} for Player ${playerIndex + 1}`);
        
        // Remove card from hand
        const handIndex = player.hand.findIndex(c => c.id === card.id);
        if (handIndex === -1) {
            console.error(`❌ Card ${card.name} not found in hand`);
            return false;
        }
        
        player.hand.splice(handIndex, 1);
        
        // Add to foundations zone
        if (!player.zones.foundations) {
            player.zones.foundations = { cards: [] };
        }
        
        player.zones.foundations.cards.push({
            ...card,
            committed: false,
            ready: true,
            playedThisTurn: true
        });
        
        // Trigger foundation played effects
        this.triggerStepEffects('foundationPlayed', { 
            playerIndex, 
            player, 
            card, 
            zone 
        });
        
        return true;
    }
    
    /**
     * Play an asset card
     */
    playAsset(playerIndex, card, zone = 'assets') {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!card) {
            console.error(`❌ No card provided to play`);
            return false;
        }
        
        console.log(`🎒 Playing asset: ${card.name} for Player ${playerIndex + 1}`);
        
        // Remove card from hand
        const handIndex = player.hand.findIndex(c => c.id === card.id);
        if (handIndex === -1) {
            console.error(`❌ Card ${card.name} not found in hand`);
            return false;
        }
        
        player.hand.splice(handIndex, 1);
        
        // Add to assets zone
        if (!player.zones.assets) {
            player.zones.assets = { cards: [] };
        }
        
        player.zones.assets.cards.push({
            ...card,
            committed: false,
            ready: true,
            playedThisTurn: true
        });
        
        // Trigger asset played effects
        this.triggerStepEffects('assetPlayed', { 
            playerIndex, 
            player, 
            card, 
            zone 
        });
        
        return true;
    }
    
    /**
     * Enhance an attack with a card
     */
    enhanceAttack(playerIndex, attack, enhancement) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!attack || !enhancement) {
            console.error(`❌ Attack or enhancement not provided`);
            return false;
        }
        
        console.log(`⚡ Enhancing attack with: ${enhancement.name}`);
        
        // Apply enhancement effects to attack
        if (enhancement.damage) {
            attack.damage += enhancement.damage;
        }
        
        if (enhancement.speed) {
            attack.speed += enhancement.speed;
        }
        
        if (enhancement.keywords) {
            attack.keywords = [...(attack.keywords || []), ...enhancement.keywords];
        }
        
        // Mark enhancement as used
        enhancement.used = true;
        enhancement.usedFor = attack.id;
        
        // Trigger enhance effects
        this.triggerStepEffects('attackEnhanced', { 
            playerIndex, 
            player, 
            attack, 
            enhancement 
        });
        
        return true;
    }
    
    /**
     * Declare an attack
     */
    declareAttack(playerIndex, attack, target) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!attack) {
            console.error(`❌ No attack provided`);
            return false;
        }
        
        console.log(`⚔️ Declaring attack: ${attack.name} targeting ${target || 'opponent'}`);
        
        // Create attack sequence
        const attackSequence = {
            id: `attack_${Date.now()}`,
            attacker: playerIndex,
            attack: attack,
            target: target,
            declared: true,
            enhanced: false,
            blocked: false,
            resolved: false,
            timestamp: Date.now()
        };
        
        // Add to attack sequence
        if (!this.gameState.attackSequence) {
            this.gameState.attackSequence = [];
        }
        this.gameState.attackSequence.push(attackSequence);
        
        // Mark attack card as committed
        attack.committed = true;
        attack.ready = false;
        
        // Trigger attack declared effects
        this.triggerStepEffects('attackDeclared', { 
            playerIndex, 
            player, 
            attackSequence 
        });
        
        return attackSequence;
    }
    
    /**
     * Declare a block
     */
    declareBlock(playerIndex, block, attack) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!block || !attack) {
            console.error(`❌ Block or attack not provided`);
            return false;
        }
        
        console.log(`🛡️ Declaring block: ${block.name} against ${attack.name}`);
        
        // Find the attack sequence
        const attackSequence = this.gameState.attackSequence.find(seq => seq.id === attack.id);
        if (!attackSequence) {
            console.error(`❌ Attack sequence not found`);
            return false;
        }
        
        // Add block to attack sequence
        attackSequence.block = {
            blocker: playerIndex,
            block: block,
            declared: true,
            timestamp: Date.now()
        };
        
        attackSequence.blocked = true;
        
        // Mark block card as committed
        block.committed = true;
        block.ready = false;
        
        // Trigger block declared effects
        this.triggerStepEffects('blockDeclared', { 
            playerIndex, 
            player, 
            attackSequence,
            block 
        });
        
        return true;
    }
    
    /**
     * Resolve combat damage
     */
    resolveDamage(playerIndex, attack, block) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!attack) {
            console.error(`❌ No attack provided`);
            return false;
        }
        
        console.log(`💥 Resolving damage for attack: ${attack.name}`);
        
        let finalDamage = attack.damage || 0;
        let blockValue = 0;
        
        // Calculate block value
        if (block) {
            blockValue = block.block || 0;
            finalDamage = Math.max(0, finalDamage - blockValue);
        }
        
        // Apply damage to target
        const targetPlayer = this.players[attack.target || (playerIndex === 0 ? 1 : 0)];
        if (targetPlayer) {
            const originalHealth = targetPlayer.health;
            targetPlayer.health = Math.max(0, targetPlayer.health - finalDamage);
            const actualDamage = originalHealth - targetPlayer.health;
            
            console.log(`💥 ${actualDamage} damage dealt to Player ${attack.target + 1 || (playerIndex === 0 ? 2 : 1)}`);
            
            // Trigger damage dealt effects
            this.triggerStepEffects('damageDealt', { 
                playerIndex, 
                player, 
                attack, 
                block, 
                damage: actualDamage,
                target: targetPlayer 
            });
        }
        
        // Mark attack as resolved
        if (attack.id) {
            const attackSequence = this.gameState.attackSequence.find(seq => seq.id === attack.id);
            if (attackSequence) {
                attackSequence.resolved = true;
            }
        }
        
        return finalDamage;
    }
    
    /**
     * Discard excess cards
     */
    discardExcess(playerIndex) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        const handSize = player.hand.length;
        const maxHandSize = player.handSize || 7;
        
        if (handSize <= maxHandSize) {
            console.log(`📚 Player ${playerIndex + 1} hand size OK (${handSize}/${maxHandSize})`);
            return true;
        }
        
        const excessCount = handSize - maxHandSize;
        console.log(`🗑️ Player ${playerIndex + 1} must discard ${excessCount} excess cards`);
        
        // For now, auto-discard from end of hand
        // In a real game, player would choose which cards to discard
        const discardedCards = [];
        for (let i = 0; i < excessCount; i++) {
            if (player.hand.length > 0) {
                const discardedCard = player.hand.pop();
                player.discard.push(discardedCard);
                discardedCards.push(discardedCard);
                console.log(`🗑️ Discarded: ${discardedCard.name}`);
            }
        }
        
        // Trigger discard effects
        this.triggerStepEffects('cardsDiscarded', { 
            playerIndex, 
            player, 
            count: excessCount,
            cards: discardedCards 
        });
        
        return discardedCards;
    }
    
    /**
     * Initialize the turn phase manager when starting the game
     */
    startGame() {
        console.log('🎮 Starting UVS Game with Turn and Phase Manager...');
        
        // Initialize the turn phase manager
        this.initializeTurnPhaseManager();
        
        // Set up initial game state
        this.gameState.gameStarted = true;
        this.gameState.phase = 'ready';
        this.gameState.step = 'ready';
        this.gameState.activePlayer = this.gameState.coinFlipWinner || 0;
        
        // Initialize turn structure
        this.gameState.gameFlow.currentTurnPlayer = this.gameState.activePlayer;
        this.gameState.gameFlow.turnNumber = 1;
        this.gameState.gameFlow.phaseNumber = 1;
        this.gameState.gameFlow.stepNumber = 1;
        
        // Start the first turn
        this.startNewTurn();
        
        console.log('✅ Game started with Turn and Phase Manager!');
        return true;
    }
    
    // === ACTION IMPLEMENTATION METHODS ===
    
    /**
     * Ready all committed cards for a player
     */
    readyCards(playerIndex) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        console.log(`🔄 Ready cards for Player ${playerIndex + 1}`);
        
        // Ready all committed cards in zones
        ['character', 'foundations', 'assets'].forEach(zoneType => {
            const zone = player.zones[zoneType];
            if (zone && zone.cards) {
                zone.cards.forEach(card => {
                    if (card.committed) {
                        card.committed = false;
                        card.ready = true;
                        console.log(`✅ Ready: ${card.name}`);
                    }
                });
            }
        });
        
        // Trigger ready effects
        this.triggerStepEffects('cardsReady', { playerIndex, player });
        
        return true;
    }
    
    /**
     * Draw cards for a player
     */
    drawCards(playerIndex, count = 1) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        console.log(`📚 Drawing ${count} cards for Player ${playerIndex + 1}`);
        
        const drawnCards = [];
        for (let i = 0; i < count; i++) {
            if (player.deck.length > 0) {
                const card = player.deck.pop();
                player.hand.push(card);
                drawnCards.push(card);
                console.log(`✅ Drew: ${card.name}`);
            } else {
                console.warn(`⚠️ Player ${playerIndex + 1} has no cards left to draw`);
                break;
            }
        }
        
        // Trigger draw effects
        this.triggerStepEffects('cardsDrawn', { 
            playerIndex, 
            player, 
            count: drawnCards.length,
            cards: drawnCards 
        });
        
        return drawnCards;
    }
    
    /**
     * Play a foundation card
     */
    playFoundation(playerIndex, card, zone = 'foundations') {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!card) {
            console.error(`❌ No card provided to play`);
            return false;
        }
        
        console.log(`🏗️ Playing foundation: ${card.name} for Player ${playerIndex + 1}`);
        
        // Remove card from hand
        const handIndex = player.hand.findIndex(c => c.id === card.id);
        if (handIndex === -1) {
            console.error(`❌ Card ${card.name} not found in hand`);
            return false;
        }
        
        player.hand.splice(handIndex, 1);
        
        // Add to foundations zone
        if (!player.zones.foundations) {
            player.zones.foundations = { cards: [] };
        }
        
        player.zones.foundations.cards.push({
            ...card,
            committed: false,
            ready: true,
            playedThisTurn: true
        });
        
        // Trigger foundation played effects
        this.triggerStepEffects('foundationPlayed', { 
            playerIndex, 
            player, 
            card, 
            zone 
        });
        
        return true;
    }
    
    /**
     * Play an asset card
     */
    playAsset(playerIndex, card, zone = 'assets') {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!card) {
            console.error(`❌ No card provided to play`);
            return false;
        }
        
        console.log(`🎒 Playing asset: ${card.name} for Player ${playerIndex + 1}`);
        
        // Remove card from hand
        const handIndex = player.hand.findIndex(c => c.id === card.id);
        if (handIndex === -1) {
            console.error(`❌ Card ${card.name} not found in hand`);
            return false;
        }
        
        player.hand.splice(handIndex, 1);
        
        // Add to assets zone
        if (!player.zones.assets) {
            player.zones.assets = { cards: [] };
        }
        
        player.zones.assets.cards.push({
            ...card,
            committed: false,
            ready: true,
            playedThisTurn: true
        });
        
        // Trigger foundation played effects
        this.triggerStepEffects('assetPlayed', { 
            playerIndex, 
            player, 
            card, 
            zone 
        });
        
        return true;
    }
    
    /**
     * Enhance an attack with a card
     */
    enhanceAttack(playerIndex, attack, enhancement) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!attack || !enhancement) {
            console.error(`❌ Attack or enhancement not provided`);
            return false;
        }
        
        console.log(`⚡ Enhancing attack with: ${enhancement.name}`);
        
        // Apply enhancement effects to attack
        if (enhancement.damage) {
            attack.damage += enhancement.damage;
        }
        
        if (enhancement.speed) {
            attack.speed += enhancement.speed;
        }
        
        if (enhancement.keywords) {
            attack.keywords = [...(attack.keywords || []), ...enhancement.keywords];
        }
        
        // Mark enhancement as used
        enhancement.used = true;
        enhancement.usedFor = attack.id;
        
        // Trigger enhance effects
        this.triggerStepEffects('attackEnhanced', { 
            playerIndex, 
            player, 
            attack, 
            enhancement 
        });
        
        return true;
    }
    
    /**
     * Declare an attack
     */
    declareAttack(playerIndex, attack, target) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!attack) {
            console.error(`❌ No attack provided`);
            return false;
        }
        
        console.log(`⚔️ Declaring attack: ${attack.name} targeting ${target || 'opponent'}`);
        
        // Create attack sequence
        const attackSequence = {
            id: `attack_${Date.now()}`,
            attacker: playerIndex,
            attack: attack,
            target: target,
            declared: true,
            enhanced: false,
            blocked: false,
            resolved: false,
            timestamp: Date.now()
        };
        
        // Add to attack sequence
        if (!this.gameState.attackSequence) {
            this.gameState.attackSequence = [];
        }
        this.gameState.attackSequence.push(attackSequence);
        
        // Mark attack card as committed
        attack.committed = true;
        attack.ready = false;
        
        // Trigger attack declared effects
        this.triggerStepEffects('attackDeclared', { 
            playerIndex, 
            player, 
            attackSequence 
        });
        
        return attackSequence;
    }
    
    /**
     * Declare a block
     */
    declareBlock(playerIndex, block, attack) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!block || !attack) {
            console.error(`❌ Block or attack not provided`);
            return false;
        }
        
        console.log(`🛡️ Declaring block: ${block.name} against ${attack.name}`);
        
        // Find the attack sequence
        const attackSequence = this.gameState.attackSequence.find(seq => seq.id === attack.id);
        if (!attackSequence) {
            console.error(`❌ Attack sequence not found`);
            return false;
        }
        
        // Add block to attack sequence
        attackSequence.block = {
            blocker: playerIndex,
            block: block,
            declared: true,
            timestamp: Date.now()
        };
        
        attackSequence.blocked = true;
        
        // Mark block card as committed
        attackSequence.block.committed = true;
        attackSequence.block.ready = false;
        
        // Trigger block declared effects
        this.triggerStepEffects('blockDeclared', { 
            playerIndex, 
            player, 
            attackSequence,
            block 
        });
        
        return true;
    }
    
    /**
     * Resolve combat damage
     */
    resolveDamage(playerIndex, attack, block) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        if (!attack) {
            console.error(`❌ No attack provided`);
            return false;
        }
        
        console.log(`💥 Resolving damage for attack: ${attack.name}`);
        
        let finalDamage = attack.damage || 0;
        let blockValue = 0;
        
        // Calculate block value
        if (block) {
            blockValue = block.block || 0;
            finalDamage = Math.max(0, finalDamage - blockValue);
        }
        
        // Apply damage to target
        const targetPlayer = this.players[attack.target || (playerIndex === 0 ? 1 : 0)];
        if (targetPlayer) {
            const originalHealth = targetPlayer.health;
            targetPlayer.health = Math.max(0, targetPlayer.health - finalDamage);
            const actualDamage = originalHealth - targetPlayer.health;
            
            console.log(`💥 ${actualDamage} damage dealt to Player ${attack.target + 1 || (playerIndex === 0 ? 2 : 1)}`);
            
            // Trigger damage dealt effects
            this.triggerStepEffects('damageDealt', { 
                playerIndex, 
                player, 
                attack, 
                block, 
                damage: actualDamage,
                target: targetPlayer 
            });
        }
        
        // Mark attack as resolved
        if (attack.id) {
            const attackSequence = this.gameState.attackSequence.find(seq => seq.id === attack.id);
            if (attackSequence) {
                attackSequence.resolved = true;
            }
        }
        
        return finalDamage;
    }
    
    /**
     * Discard excess cards
     */
    discardExcess(playerIndex) {
        const player = this.players[playerIndex];
        if (!player) {
            console.error(`❌ Player ${playerIndex} not found`);
            return false;
        }
        
        const handSize = player.hand.length;
        const maxHandSize = player.handSize || 7;
        
        if (handSize <= maxHandSize) {
            console.log(`📚 Player ${playerIndex + 1} hand size OK (${handSize}/${maxHandSize})`);
            return true;
        }
        
        const excessCount = handSize - maxHandSize;
        console.log(`🗑️ Player ${playerIndex + 1} must discard ${excessCount} excess cards`);
        
        // For now, auto-discard from end of hand
        // In a real game, player would choose which cards to discard
        const discardedCards = [];
        for (let i = 0; i < excessCount; i++) {
            if (player.hand.length > 0) {
                const discardedCard = player.hand.pop();
                player.discard.push(discardedCard);
                discardedCards.push(discardedCard);
                console.log(`🗑️ Discarded: ${discardedCard.name}`);
            }
        }
        
        // Trigger discard effects
        this.triggerStepEffects('cardsDiscarded', { 
            playerIndex, 
            player, 
            count: excessCount,
            cards: discardedCards 
        });
        
        return discardedCards;
    }
}

class UVSPlayer {
    constructor(id, name) {
        this.id = id;
        this.name = name;
        this.health = 20;
        this.handSize = 7;
        
        // === SYMBOL/RESOURCE SYSTEM ===
        this.deckPrimarySymbols = []; // Primary symbols of the deck
        this.characterSymbols = []; // Symbols from character card
        this.attunedSymbols = []; // Attuned symbols (modern UVS mechanic)
        
        // UVS Zones
        this.deck = new UVSZone('deck');
        this.hand = new UVSZone('hand');
        this.cardPool = new UVSZone('cardpool');
        this.stage = new UVSZone('stage');
        this.discard = new UVSZone('discard');
        this.momentum = new UVSZone('momentum');
        this.removed = new UVSZone('removed');
        this.rfg = new UVSZone('rfg'); // Remove From Game zone
        this.assets = new UVSZone('assets');
        this.character = new UVSZone('character');
        this.foundations = new UVSZone('foundations');
    }

    startTurn(isFirstPlayer) {
        if (!isFirstPlayer) {
            this.readyCards();
            this.drawCards();
        }
    }

    readyCards() {
        // Ready all committed cards (turn them back to ready state)
        this.character.cards.forEach(card => {
            card.committed = false;
            card.ready = true;
        });
        
        this.foundations.cards.forEach(card => {
            card.committed = false;
            card.ready = true;
        });
        
        this.assets.cards.forEach(card => {
            card.committed = false;
            card.ready = true;
        });
        
        console.log(`🔄 Player ${this.id + 1} readied all committed cards`);
    }

    drawCard() {
        if (this.deck.size() > 0) {
            const card = this.deck.draw();
            this.hand.add(card);
            return card;
        }
        return null;
    }

    drawCards() {
        const cardsToDraw = this.handSize - this.hand.size();
        for (let i = 0; i < cardsToDraw; i++) {
            this.drawCard();
        }
    }

    moveAttacksToMomentum() {
        // Move attacks that dealt damage to momentum
        this.cardPool.cards.forEach(card => {
            if (this.cardDatabase[card.cardId].type === 'attack' && card.counters.get('damage') > 0) {
                this.cardPool.remove(card);
                this.momentum.add(card);
            }
        });
    }
    
    /**
     * Set the deck's primary symbols based on character card
     */
    setDeckPrimarySymbols(characterCard) {
        if (!characterCard) {
            console.warn(`⚠️ No character card provided`);
            return;
        }
        
        let characterSymbols = [];
        if (characterCard.symbols) {
            if (Array.isArray(characterCard.symbols)) {
                characterSymbols = characterCard.symbols;
            } else if (typeof characterCard.symbols === 'string') {
                // Handle comma-separated string format
                characterSymbols = characterCard.symbols.split(',').map(s => s.trim()).filter(s => s);
            }
        }
        
        if (characterSymbols.length === 0) {
            console.warn(`⚠️ Character card has no symbols defined:`, characterCard);
            // Set default symbols to allow basic gameplay
            characterSymbols = ['neutral'];
        }
        
        this.deckPrimarySymbols = [...characterSymbols];
        this.characterSymbols = [...characterSymbols];
        
        console.log(`🎭 Player ${this.id + 1} deck primary symbols set to:`, this.deckPrimarySymbols);
    }
    
    /**
     * Add attuned symbols (modern UVS mechanic)
     */
    addAttunedSymbols(symbols) {
        if (Array.isArray(symbols)) {
            this.attunedSymbols.push(...symbols);
        } else {
            this.attunedSymbols.push(symbols);
        }
        
        // Remove duplicates
        this.attunedSymbols = [...new Set(this.attunedSymbols)];
        
        console.log(`✨ Player ${this.id + 1} attuned symbols updated:`, this.attunedSymbols);
    }
    
    /**
     * Get all available symbols for this player
     */
    getAvailableSymbols() {
        const allSymbols = [...this.deckPrimarySymbols, ...this.attunedSymbols];
        return [...new Set(allSymbols)]; // Remove duplicates
    }
    
    /**
     * Check if a card can be played based on symbol requirements
     */
    canPlayCardBySymbols(cardData) {
        if (!cardData) {
            return { canPlay: false, reason: 'No card data provided' };
        }
        
        // Handle different symbol formats
        let cardSymbols = [];
        if (cardData.symbols) {
            if (Array.isArray(cardData.symbols)) {
                cardSymbols = cardData.symbols;
            } else if (typeof cardData.symbols === 'string') {
                // Handle comma-separated string format
                cardSymbols = cardData.symbols.split(',').map(s => s.trim()).filter(s => s);
            }
        }
        
        if (cardSymbols.length === 0) {
            // Cards without symbols can always be played
            return { canPlay: true, reason: 'Card has no symbol requirements' };
        }
        
        const availableSymbols = this.getAvailableSymbols();
        
        // Check if card shares any symbol with available symbols
        const sharedSymbols = cardSymbols.filter(symbol => 
            availableSymbols.includes(symbol)
        );
        
        if (sharedSymbols.length > 0) {
            return { 
                canPlay: true, 
                reason: `Card shares symbols: ${sharedSymbols.join(', ')}`,
                sharedSymbols: sharedSymbols
            };
        } else {
            return { 
                canPlay: false, 
                reason: `Card symbols (${cardSymbols.join(', ')}) don't match available symbols (${availableSymbols.join(', ')})`
            };
        }
    }
    
    /**
     * Check if a card is ready (not committed)
     */
    isCardReady(card) {
        return card && !card.committed && card.ready;
    }
    
    /**
     * Get all ready cards that can be committed
     */
    getReadyCards() {
        const readyCards = [];
        
        // Add character if ready
        if (this.character.cards.length > 0) {
            const character = this.character.cards[0];
            if (this.isCardReady(character)) {
                readyCards.push({
                    card: character,
                    type: 'character',
                    controlValue: 1,
                    name: character.name
                });
            }
        }
        
        // Add ready foundations
        this.foundations.cards.forEach(foundation => {
            if (this.isCardReady(foundation)) {
                readyCards.push({
                    card: foundation,
                    type: 'foundation',
                    controlValue: 1,
                    name: foundation.name
                });
            }
        });
        
        return readyCards;
    }
}

class UVSZone {
    constructor(name) {
        this.name = name;
        this.cards = [];
    }

    add(card) {
        this.cards.push(card);
    }

    remove(card) {
        const index = this.cards.indexOf(card);
        if (index > -1) {
            this.cards.splice(index, 1);
        }
    }

    size() {
        return this.cards.length;
    }

    draw() {
        return this.cards.pop();
    }

    shuffle() {
        // Fisher-Yates shuffle algorithm
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }
}

// Global game instance - created in game_mode.js
