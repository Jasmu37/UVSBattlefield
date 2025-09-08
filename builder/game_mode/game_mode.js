// UVS Game Mode - Main Entry Point
// INTEGRATED WITH UNIVERSAL ABILITY SYSTEM AND EXISTING DECKBUILDER

let currentDeck = null;
let gameStarted = false;

// Game state tracking
let gameInitialized = false;
let mulliganPhase = true;
let playersReady = [false, false]; // Track which players have confirmed their hands

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎮 UVS Game Mode initializing...');
    
    // Initialize the game engine
    window.uvsGame = new UVSGameEngine();
    
    // Initialize the universal ability system
    if (typeof initializeAdvancedGameState === 'function') {
        console.log('🎮 Initializing Universal Ability System...');
        window.game = window.uvsGame; // Bridge current game to universal system
        initializeAdvancedGameState();
        console.log('✅ Universal Ability System initialized!');
        } else {
        console.warn('⚠️ Universal Ability System not found');
    }
    
    // Initialize UI Controller
    setTimeout(() => {
        console.log('🎮 Initializing UI Controller...');
        window.uiController = new UVSUIController(window.uvsGame);
        console.log('🎮 UI Controller initialized with game:', window.uvsGame);
        console.log('🎮 UI Controller instance:', window.uiController);
        
        // Set up button event listeners
        setupGameControlButtons();
    }, 100);
    
    // Check if we have deck parameters from the launcher
    const urlParams = new URLSearchParams(window.location.search);
    const player1Deck = urlParams.get('player1');
    const player2Deck = urlParams.get('player2');
    
    console.log('🎮 GAME MODE PAGE LOADED');
    console.log('🔍 URL Parameters:', { player1: player1Deck, player2: player2Deck });
    
    if (player1Deck && player2Deck) {
        console.log('🎯 BOTH DECK PARAMETERS FOUND:', player1Deck, player2Deck);
        console.log('📥 Starting to load both decks...');
        loadBothDecks(player1Deck, player2Deck);
    } else if (urlParams.get('deck')) {
        // Fallback for single deck parameter (backward compatibility)
        console.log('🎯 SINGLE DECK PARAMETER FOUND:', urlParams.get('deck'));
        loadDeck(urlParams.get('deck'));
    } else {
        console.log('📋 NO DECK PARAMETERS - loading test Stun deck for testing...');
        // Load test Stun deck for testing the interactive Stun mechanic
        loadTestStunDeck();
    }
    
    console.log('🎮 UVS Game Mode ready!');
});

// Show message that game mode should be accessed through launcher
function showLauncherMessage() {
    const gameArea = document.querySelector('.game-area');
    if (gameArea) {
        gameArea.innerHTML = `
            <div style="text-align: center; padding: 50px; color: #ff6b35;">
                <h2>🎮 UVS Game Mode</h2>
                <p>This game mode should be accessed through the deck launcher.</p>
                <p>Please use the "Launch Game" button from your deck selection.</p>
                <a href="/builder/deckbuilder.html" style="color: #ff6b35; text-decoration: underline;">← Back to Deckbuilder</a>
            </div>
        `;
    }
}

// Global function for game engine to call
window.updateGameDisplay = function() {
    if (window.uiController) {
        window.uiController.updateDisplay();
    }
};

// === DECK LOADING AND GAME INITIALIZATION ===

async function loadDeck(deckName) {
    try {
        console.log('🎯 Loading deck:', deckName);
        
        // Use the existing deckbuilder endpoint
        const response = await fetch(`/api/game-decks/${deckName}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const deck = await response.json();
        console.log('Loaded deck from deckbuilder:', deck);
        
        // Store the deck
        currentDeck = deck;
        
        // Hide deck selection
        const deckSelection = document.getElementById('deck-selection');
        if (deckSelection) {
            deckSelection.style.display = 'none';
        }
        
        // Show the game interface
        showGameInterface();
        
        // Initialize the game with this deck
        initializeGameWithDeck(deck);
        
    } catch (error) {
        console.error('Error loading deck:', error);
        alert('Failed to load deck: ' + error.message);
    }
}

async function loadBothDecks(player1DeckName, player2DeckName) {
    try {
        console.log('🎯 LOADING BOTH DECKS FROM SERVER...');
        console.log('   Player 1 deck file:', player1DeckName);
        console.log('   Player 2 deck file:', player2DeckName);
        
        // Load both decks in parallel
        const [player1Response, player2Response] = await Promise.all([
            fetch(`/api/game-decks/${player1DeckName}`),
            fetch(`/api/game-decks/${player2DeckName}`)
        ]);
        
        if (!player1Response.ok || !player2Response.ok) {
            throw new Error(`Failed to load decks: ${player1Response.statusText} / ${player2Response.statusText}`);
        }
        
        const [player1Deck, player2Deck] = await Promise.all([
            player1Response.json(),
            player2Response.json()
        ]);
        
        console.log('✅ BOTH DECKS LOADED SUCCESSFULLY FROM SERVER');
        console.log('📊 PLAYER 1 DECK OBJECT (full):', player1Deck);
        console.log('📊 PLAYER 2 DECK OBJECT (full):', player2Deck);
        console.log('🎴 Player 1 deck summary:', {
            name: player1Deck.name,
            character: player1Deck.character?.length || 0,
            foundations: player1Deck.foundations?.length || 0,
            attacks: player1Deck.attacks?.length || 0,
            actions: player1Deck.actions?.length || 0
        });
        console.log('🎴 Player 2 deck summary:', {
            name: player2Deck.name,
            character: player2Deck.character?.length || 0,
            foundations: player2Deck.foundations?.length || 0,
            attacks: player2Deck.attacks?.length || 0,
            actions: player2Deck.actions?.length || 0
        });
        
        // Store both decks
        currentDeck = { player1: player1Deck, player2: player2Deck };
        
        // Show the game interface
        showGameInterface();
        
        // Initialize the game with both decks
        await initializeGameWithBothDecks(player1Deck, player2Deck);
        
        // Auto-start the game after a brief delay to ensure everything is loaded
        setTimeout(() => {
            console.log('🎮 AUTO-STARTING GAME...');
            startGame();
            
            // Ensure UI controller is ready and update display
            setTimeout(() => {
                if (window.uiController) {
                    console.log('🎮 UI Controller found, updating display...');
                    window.uiController.updateDisplay();
                } else {
                    console.log('🎮 Creating new UI Controller...');
                    window.uiController = new UVSUIController();
                }
                
                // Initialize universal ability system
                if (window.UNIVERSAL_ABILITY_SYSTEM) {
                    console.log('🎮 Initializing Universal Ability System...');
                    initializeUniversalAbilitySystem();
        } else {
                    console.log('⚠️ Universal Ability System not found');
        }
            }, 1000);
        }, 500);
        
    } catch (error) {
        console.error('❌ ERROR LOADING DECKS:', error);
        alert('Failed to load decks: ' + error.message);
    }
}

async function loadTestStunDeck() {
    try {
        console.log('🎯 Loading test Stun deck for keyword testing...');
        
        // Load the test deck
        const response = await fetch('/game_decks/test_stun_deck.json');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const testDeck = await response.json();
        console.log('✅ Test Stun deck loaded:', testDeck);
        
        // Convert to game format (both players use the same deck for testing)
        const player1Deck = {
            name: "Player 1 - " + testDeck.name,
            character: [testDeck.character],
            foundations: [], // Add some foundations for testing
            attacks: testDeck.cards.filter(card => card.type === 'Attack'),
            actions: testDeck.cards.filter(card => card.type === 'Action'),
            assets: testDeck.cards.filter(card => card.type === 'Asset')
        };
        
        const player2Deck = {
            name: "Player 2 - Test Opponent",
            character: [testDeck.character], // Same character for simplicity
            foundations: [], // Add some foundations for Stun targets
            attacks: [],
            actions: [],
            assets: []
        };
        
        console.log('🎮 Test decks prepared:', { player1Deck, player2Deck });
        
        // Store both decks
        currentDeck = { player1: player1Deck, player2: player2Deck };
        
        // Show the game interface
        showGameInterface();
        
        // Initialize the game with both decks
        await initializeGameWithBothDecks(player1Deck, player2Deck);
        
        // Auto-start the automated game sequence
        setTimeout(() => {
            console.log('🎮 AUTO-STARTING AUTOMATED GAME SEQUENCE...');
            startAutomatedGameSequence();
        }, 500);
        
    } catch (error) {
        console.error('❌ ERROR LOADING TEST STUN DECK:', error);
        console.log('📋 Falling back to launcher message...');
        showLauncherMessage();
    }
}

function showGameInterface() {
    // Show basic game interface (NOT end turn controls yet - those come after mulligan)
    console.log('🎮 Showing basic game interface (mulligan phase will start soon)...');
    
    // Show start game button
    const startGameBtn = document.getElementById('start-game-btn');
    if (startGameBtn) {
        startGameBtn.style.display = 'inline-block';
    }
}

function showGameControls() {
    // No longer adding extra buttons - we have clean HTML with only the three essential buttons
    console.log('🎮 Game controls are already clean in HTML - no additional buttons needed');
}

function initializeGameWithDeck(deck) {
    console.log('🎯 Initializing game with deck:', deck.name);
    
    if (window.uvsGame) {
        window.uvsGame.initializeWithDeck(deck);
    } else {
        console.error('❌ Game engine not found!');
    }
}

async function initializeGameWithBothDecks(player1Deck, player2Deck) {
    console.log('🎯 Initializing game with both decks:', player1Deck?.name || 'Unknown P1', player2Deck?.name || 'Unknown P2');
    console.log('   Player 1 deck object:', player1Deck);
    console.log('   Player 2 deck object:', player2Deck);
    
    if (window.uvsGame) {
        await window.uvsGame.initializeWithBothDecks(player1Deck, player2Deck);
        console.log('✅ Game initialization completed successfully!');
    } else {
        console.error('❌ Game engine not found!');
    }
}

function startGame() {
    console.log('🎮 START GAME FUNCTION CALLED!');
    console.log('🎯 Confirmation: Game is starting...');
    
    if (window.uvsGame) {
        console.log('✅ Game engine found, entering mulligan phase directly...');
        console.log('🔧 Skipping redundant initialization - game already set up, going to mulligan...');
        
        // The game is already initialized, just enter the mulligan phase
        if (window.uvsGame.gameState && window.uvsGame.gameState.gameStarted) {
            console.log('🎯 Game already initialized, performing coin flip and entering mulligan...');
            
            // First perform coin flip to determine first player
            console.log('🔍 DEBUG: Checking firstPlayer before coin flip:', window.uvsGame.gameState.firstPlayer);
            if (window.uvsGame.gameState.firstPlayer === undefined || window.uvsGame.gameState.firstPlayer === null) {
                console.log('🪙 Determining first player...');
                window.uvsGame.determineFirstPlayer();
                console.log('🔍 DEBUG: firstPlayer after determination:', window.uvsGame.gameState.firstPlayer);
            } else {
                console.log('🎯 firstPlayer already set:', window.uvsGame.gameState.firstPlayer);
            }
            
            // Then enter mulligan phase
            window.uvsGame.enterMulliganPhase();
            console.log('✅ Coin flip and mulligan phase entered!');
        } else {
            console.error('❌ Game not properly initialized yet');
        }
        
        // Update the UI to show cards
        if (window.uiController) {
            console.log('🎮 Updating UI display...');
            window.uiController.updateDisplay();
        } else {
            console.log('🎮 UI Controller not found, updating game display directly...');
            if (window.updateGameDisplay) {
                window.updateGameDisplay();
            }
        }
        
        // Auto-proceed to coin flip and mulligan
        setTimeout(() => {
            console.log('🪙 AUTO-PROCEEDING TO COIN FLIP...');
            if (window.uvsGame && window.uvsGame.coinFlipWinner === null) {
                console.log('🪙 Starting coin flip...');
                flipCoin();
            }
        }, 1000);
        
        // Test if cards are now clickable
        setTimeout(() => {
            console.log('🧪 Testing card clickability...');
            const handCards = document.querySelectorAll('.hand-card-item');
            console.log(`Found ${handCards.length} hand cards`);
            handCards.forEach((card, index) => {
                console.log(`Card ${index}:`, card);
            });
        }, 1000);
    } else {
        console.error('❌ Game engine not found!');
    }
}

function drawCards() {
    if (window.uvsGame && window.uvsGame.players[0]) {
        const player = window.uvsGame.players[0];
        player.drawCards(3); // Draw 3 more cards
        window.uvsGame.updateUI();
        console.log('🎴 Drew 3 cards, hand now has:', player.hand.length);
    }
}

// === UNIVERSAL ABILITY SYSTEM INTEGRATION ===

function initializeUniversalAbilitySystem() {
    console.log('🎮 INITIALIZING UNIVERSAL ABILITY SYSTEM...');
    
    if (!window.UNIVERSAL_ABILITY_SYSTEM) {
        console.error('❌ Universal Ability System not found!');
        return false;
    }
    
    try {
        // Initialize the global system
        const uas = window.UNIVERSAL_ABILITY_SYSTEM;
        
        // Connect to game engine
        if (window.uvsGame) {
            console.log('🔗 Connecting Universal Ability System to game engine...');
            
            // Override game engine methods to integrate with ability system
            const originalStartGame = window.uvsGame.startGame;
            window.uvsGame.startGame = function() {
                console.log('🎮 Game starting with Universal Ability System...');
                
                // Call original method
                const result = originalStartGame.call(this);
                
                // Initialize ability system state
                uas.initializeGameState(this);
                
                console.log('✅ Universal Ability System initialized with game');
                return result;
            };
            
            // Override player methods
            window.uvsGame.players.forEach((player, index) => {
                const originalDrawCards = player.drawCards;
                player.drawCards = function(count = 1) {
                    const result = originalDrawCards.call(this, count);
                    
                    // Trigger draw effects
                    uas.triggerResponseAbilities('afterCardDrawn', {
                        playerIndex: index,
                        cardCount: count,
                        player: this
                    });
                    
                    return result;
                };
                
                const originalPlayCard = player.playCard;
                player.playCard = function(card, zone) {
                    const result = originalPlayCard.call(this, card, zone);
                    
                    // Trigger play effects
                    uas.triggerResponseAbilities('afterCardPlayed', {
                        playerIndex: index,
                        card: card,
                        zone: zone,
                        player: this
                    });
                    
                    return result;
                };
            });
            
            console.log('✅ Game engine methods overridden with ability system');
        }
        
        // Initialize response triggers
        uas.initializeResponseTriggers();
        
        // Set up phase management
        uas.setupPhaseManagement();
        
        console.log('✅ Universal Ability System fully initialized!');
        return true;
        
    } catch (error) {
        console.error('❌ Error initializing Universal Ability System:', error);
        return false;
    }
}

// Make function globally available
window.initializeUniversalAbilitySystem = initializeUniversalAbilitySystem;

// === DECK CONVERSION UTILITIES ===

function convertDeckToGameFormat(deck) {
    const gameDeck = {
        character: [],
        foundations: [],
        attacks: [],
        actions: []
    };

    // Process character
    if (deck.character && deck.character.length > 0) {
        gameDeck.character = deck.character.map(char => ({
            ...char,
            vitality: char.vitality || 20,
            hand_size: char.hand_size || 7
        }));
    }

    // Process all card types
    ['foundations', 'attacks', 'actions'].forEach(type => {
        if (deck[type] && Array.isArray(deck[type])) {
            gameDeck[type] = deck[type].map(card => ({
                ...card,
                id: card.id || card.card_id,
                image_url: card.image_url || card.image
            }));
        }
    });

    return gameDeck;
}



// === ERROR HANDLING ===

function showError(message) {
    console.error('❌ Error:', message);
    
    const gameContainer = document.querySelector('.game-container');
    if (gameContainer) {
        const errorDiv = document.createElement('div');
        errorDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #e74c3c;
            color: white;
            padding: 15px;
            border-radius: 5px;
            z-index: 1000;
            max-width: 300px;
        `;
        errorDiv.textContent = message;
        gameContainer.appendChild(errorDiv);
        
        // Remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }
}

// === DEBUGGING AND TESTING ===

function debugGameState() {
    if (window.uvsGame) {
        console.log('🎮 Current Game State:', window.uvsGame.gameState);
        console.log('👥 Players:', window.uvsGame.players);
        console.log('📚 Card Database Size:', Object.keys(window.uvsGame.cardDatabase).length);
    } else {
        console.log('❌ Game engine not found');
    }
}

// Make debug function globally available
window.debugGameState = debugGameState;

// Make card preview functions globally available
window.closeCardPreview = function() {
    if (window.uiController) {
        window.uiController.closeCardPreview();
    }
};

// === MULLIGAN PHASE FUNCTIONS ===

function startMulliganPhase() {
    console.log('🔄 MULLIGAN PHASE STARTING...');
    
    if (window.uvsGame) {
        // Set game state to mulligan phase
        window.uvsGame.gameState.phase = 'mulligan';
        window.uvsGame.gameState.step = 'mulligan';
        
        console.log('🎯 Mulligan phase active for both players');
        console.log('👤 Player 1 hand:', window.uvsGame.players[0].hand.length, 'cards');
        console.log('👤 Player 2 hand:', window.uvsGame.players[1].hand.length, 'cards');
        
        // Show mulligan buttons
        showMulliganControls();
        
        // Update UI
        window.uvsGame.updateUI();
        
        console.log('✅ Mulligan phase started successfully');
    } else {
        console.error('❌ Game engine not found for mulligan phase');
    }
}

function showMulliganControls() {
    console.log('🎮 Showing mulligan controls...');
    
    // Show mulligan buttons
    const mulliganBtn = document.getElementById('mulligan-btn');
    const keepHandBtn = document.getElementById('keep-hand-btn');
    
    if (mulliganBtn) mulliganBtn.style.display = 'inline-block';
    if (keepHandBtn) keepHandBtn.style.display = 'inline-block';
    
    // Hide coin flip button since it's done
    const coinFlipBtn = document.getElementById('coin-flip-btn');
    if (coinFlipBtn) coinFlipBtn.style.display = 'none';
    
    console.log('✅ Mulligan controls displayed');
}

function mulligan() {
    console.log('🔄 MULLIGAN FUNCTION CALLED');
    
    if (window.uvsGame) {
        const activePlayer = window.uvsGame.players[window.uvsGame.activePlayer];
        console.log(`👤 Player ${window.uvsGame.activePlayer + 1} is mulliganing...`);
        
        // Return current hand to deck
        const currentHand = [...activePlayer.hand];
        activePlayer.deck.cards = activePlayer.deck.cards.concat(currentHand);
    activePlayer.hand = [];
        
        console.log(`🃏 Returned ${currentHand.length} cards to deck`);
        console.log(`📚 Deck now has ${activePlayer.deck.cards.length} cards`);
    
    // Shuffle deck
        activePlayer.deck.shuffle();
        console.log('🔀 Deck shuffled');
    
    // Draw new hand
        activePlayer.drawCards();
        console.log(`✋ New hand drawn: ${activePlayer.hand.length} cards`);
        
        // Update UI
        window.uvsGame.updateUI();
        
        console.log('✅ Mulligan completed successfully');
    } else {
        console.error('❌ Game engine not found for mulligan');
    }
}

function keepHand() {
    console.log('✋ KEEP HAND FUNCTION CALLED');
    
    if (window.uvsGame) {
        const activePlayer = window.uvsGame.players[window.uvsGame.activePlayer];
        console.log(`👤 Player ${window.uvsGame.activePlayer + 1} is keeping their hand`);
        console.log(`✋ Hand contains ${activePlayer.hand.length} cards`);
        
        // Check if both players have made their mulligan decision
        if (window.uvsGame.gameState.mulliganDecisions) {
            window.uvsGame.gameState.mulliganDecisions[window.uvsGame.activePlayer] = 'keep';
        } else {
            window.uvsGame.gameState.mulliganDecisions = [null, null];
            window.uvsGame.gameState.mulliganDecisions[window.uvsGame.activePlayer] = 'keep';
        }
        
        // Switch to next player if available
        if (window.uvsGame.activePlayer === 0) {
            window.uvsGame.activePlayer = 1;
            console.log('🔄 Switching to Player 2 for mulligan decision');
            
            // Show mulligan controls for Player 2
            showMulliganControls();
        } else {
            // Both players have decided, proceed to game start
            console.log('✅ Both players have made mulligan decisions, starting game...');
            proceedToGameStart();
        }
        
        // Update UI
        window.uvsGame.updateUI();
        
    } else {
        console.error('❌ Game engine not found for keep hand');
    }
}

function proceedToGameStart() {
    console.log('🎮 PROCEEDING TO GAME START...');
    
    if (window.uvsGame) {
        // Hide mulligan controls
        const mulliganBtn = document.getElementById('mulligan-btn');
        const keepHandBtn = document.getElementById('keep-hand-btn');
        
        if (mulliganBtn) mulliganBtn.style.display = 'none';
        if (keepHandBtn) keepHandBtn.style.display = 'none';
        
        // Set game state to ready
        window.uvsGame.gameState.phase = 'start';
        window.uvsGame.gameState.step = 'ready';
        
        // Update UI
        window.uvsGame.updateUI();
        
        console.log('✅ Game is now ready to begin!');
        console.log('🎯 First player:', window.uvsGame.coinFlipWinner);
        console.log('🎮 Game state:', window.uvsGame.gameState);
    } else {
        console.error('❌ Game engine not found for game start');
    }
}

// === AUTOMATED GAME SEQUENCE FUNCTIONS ===

/**
 * Set up button event listeners for clean game controls
 */
function setupGameControlButtons() {
    console.log('🎮 Setting up game control buttons...');
    
    // Get button elements
    const mulliganBtn = document.getElementById('mulligan-hand');
    const keepHandBtn = document.getElementById('keep-hand');
    const endTurnBtn = document.getElementById('end-turn');
    
    if (mulliganBtn) {
        mulliganBtn.addEventListener('click', handleMulliganHand);
        console.log('✅ Mulligan Hand button connected');
    }
    
    if (keepHandBtn) {
        keepHandBtn.addEventListener('click', handleKeepHand);
        console.log('✅ Keep Hand button connected');
    }
    
    if (endTurnBtn) {
        endTurnBtn.addEventListener('click', handleEndTurn);
        console.log('✅ End Turn button connected');
    }
}

/**
 * Start the automated game sequence
 */
function startAutomatedGameSequence() {
    console.log('🎮 === STARTING AUTOMATED GAME SEQUENCE ===');
    
    // The game engine now handles the complete sequence automatically
    if (window.uvsGame) {
        console.log('🎯 Calling game engine startGame() - handles complete UVS sequence');
        window.uvsGame.startGame();
        gameInitialized = true;
        
        // Show mulligan controls (engine will set phase to 'mulligan')
        setTimeout(() => {
            console.log(`🔍 Checking game phase: ${window.uvsGame.gameState.phase}`);
            if (window.uvsGame.gameState.phase === 'mulligan') {
                showMulliganControls();
                console.log('✅ Automated sequence complete - Mulligan phase active');
                
                // Update UI
                if (window.uiController) {
                    window.uiController.updateDisplay();
                }
            } else {
                console.log(`⚠️ Game phase is '${window.uvsGame.gameState.phase}', not 'mulligan'`);
                console.log('🔧 Forcing mulligan controls to show anyway for testing');
                showMulliganControls();
            }
        }, 500); // Increased timeout to ensure game is fully loaded
    }
}

/**
 * Show mulligan controls and hide end turn button
 */
function showMulliganControls() {
    console.log('🎮 Showing mulligan controls...');
    
    const mulliganBtn = document.getElementById('mulligan-hand');
    const keepHandBtn = document.getElementById('keep-hand');
    const endTurnBtn = document.getElementById('end-turn');
    
    if (mulliganBtn) mulliganBtn.style.display = 'inline-block';
    if (keepHandBtn) keepHandBtn.style.display = 'inline-block';
    if (endTurnBtn) endTurnBtn.style.display = 'none';
    
    console.log('✅ Mulligan controls visible, end turn hidden');
}

/**
 * Hide mulligan controls and show end turn button (called AFTER mulligan phase)
 */
function showEndTurnControls() {
    console.log('🎮 Showing end turn controls (mulligan phase complete)...');
    
    const mulliganBtn = document.getElementById('mulligan-hand');
    const keepHandBtn = document.getElementById('keep-hand');
    const endTurnBtn = document.getElementById('end-turn');
    
    if (mulliganBtn) mulliganBtn.style.display = 'none';
    if (keepHandBtn) keepHandBtn.style.display = 'none';
    if (endTurnBtn) endTurnBtn.style.display = 'inline-block';
    
    console.log('✅ End turn controls visible, mulligan phase complete');
}

/**
 * Handle mulligan hand button click
 */
function handleMulliganHand() {
    console.log('🔄 MULLIGAN HAND BUTTON CLICKED');
    console.log('🔍 DEBUG: window.uvsGame exists?', !!window.uvsGame);
    
    if (!window.uvsGame) {
        console.error('❌ Cannot mulligan: uvsGame not ready');
        return;
    }
    
    console.log('🔍 DEBUG: Current game phase:', window.uvsGame.gameState.phase);
    console.log('🔍 DEBUG: Current mulligan player:', window.uvsGame.gameState.currentMulliganPlayer);
    
    if (window.uvsGame.gameState.phase !== 'mulligan') {
        console.error('❌ Cannot mulligan: not in mulligan phase');
        console.log('🔍 DEBUG: Available phases - current phase is:', window.uvsGame.gameState.phase);
        return;
    }
    
    const currentPlayer = window.uvsGame.gameState.currentMulliganPlayer;
    console.log(`👤 Player ${currentPlayer + 1} chose to mulligan their hand`);
    
    // Use the game engine's mulligan decision handler
    const result = window.uvsGame.handleMulliganDecision(currentPlayer, 'mulligan');
    console.log('🔍 DEBUG: Mulligan decision result:', result);
    
    // Check if we should hide buttons (both players decided)
    checkMulliganComplete();
}

/**
 * Handle keep hand button click
 */
function handleKeepHand() {
    console.log('✋ KEEP HAND BUTTON CLICKED');
    console.log('🔍 DEBUG: window.uvsGame exists?', !!window.uvsGame);
    
    if (!window.uvsGame) {
        console.error('❌ Cannot keep hand: uvsGame not ready');
        return;
    }
    
    console.log('🔍 DEBUG: Current game phase:', window.uvsGame.gameState.phase);
    console.log('🔍 DEBUG: Current mulligan player:', window.uvsGame.gameState.currentMulliganPlayer);
    
    if (window.uvsGame.gameState.phase !== 'mulligan') {
        console.error('❌ Cannot keep hand: not in mulligan phase');
        console.log('🔍 DEBUG: Available phases - current phase is:', window.uvsGame.gameState.phase);
        return;
    }
    
    const currentPlayer = window.uvsGame.gameState.currentMulliganPlayer;
    console.log(`👤 Player ${currentPlayer + 1} chose to keep their hand`);
    
    // Use the game engine's mulligan decision handler
    const result = window.uvsGame.handleMulliganDecision(currentPlayer, 'keep');
    console.log('🔍 DEBUG: Keep hand decision result:', result);
    
    // Check if we should hide buttons (both players decided)
    checkMulliganComplete();
}

/**
 * Check if mulligan phase is complete and hide buttons if needed
 */
function checkMulliganComplete() {
    if (!window.uvsGame) return;
    
    const decisions = window.uvsGame.gameState.mulliganDecisions;
    const currentPlayer = window.uvsGame.gameState.currentMulliganPlayer;
    
    // If both players have decided, hide mulligan buttons and show end turn
    if (decisions[0] !== null && decisions[1] !== null) {
        console.log('✅ Both players have made mulligan decisions - hiding buttons');
        
        // End mulligan phase
        mulliganPhase = false;
        
        // Hide mulligan controls and show game controls
        showEndTurnControls();
        
        console.log('🎯 Mulligan phase complete - first turn ready!');
        } else {
        // Show specific player waiting message
        if (decisions[0] === null && decisions[1] === null) {
            console.log('⏳ Waiting for both players to make their mulligan decisions...');
        } else if (decisions[0] === null) {
            console.log('⏳ Waiting for Player 1 to make their mulligan decision...');
        } else if (decisions[1] === null) {
            console.log('⏳ Waiting for Player 2 to make their mulligan decision...');
        }
        
        // Also log current mulligan player for debugging
        if (currentPlayer !== undefined) {
            console.log(`🎯 Current mulligan player: Player ${currentPlayer + 1}`);
        }
    }
}

/**
 * Handle end turn button click
 */
function handleEndTurn() {
    console.log('🔄 END TURN BUTTON CLICKED');
    
    if (mulliganPhase || !window.uvsGame) {
        console.error('❌ Cannot end turn: still in mulligan phase or game not ready');
        return;
    }
    
    // Verify it's a valid phase to end turn
    const currentPhase = window.uvsGame.gameState.phase;
    if (currentPhase === 'mulligan') {
        console.log('❌ Cannot end turn during mulligan phase');
        return;
    }
    
    const currentPlayer = window.uvsGame.gameState.activePlayer;
    console.log(`👤 Player ${currentPlayer + 1} is ending their turn during ${currentPhase} phase`);
    
    // Call the game engine's complete end turn method
    window.uvsGame.endTurn();
    
    // Update the UI to reflect all zone changes
    if (window.uiController) {
        window.uiController.updateDisplay();
    }
    
    console.log('✅ End turn complete - card pool distributed, switched to next player');
    
    console.log('✅ Turn ended successfully');
}

// Make functions globally available
window.setupGameControlButtons = setupGameControlButtons;
window.startAutomatedGameSequence = startAutomatedGameSequence;
window.handleMulliganHand = handleMulliganHand;
window.handleKeepHand = handleKeepHand;
window.handleEndTurn = handleEndTurn;

// Make mulligan functions globally available
window.startMulliganPhase = startMulliganPhase;
window.mulligan = mulligan;
window.keepHand = keepHand;
window.proceedToGameStart = proceedToGameStart;

console.log('🎮 UVS Game Mode script loaded');