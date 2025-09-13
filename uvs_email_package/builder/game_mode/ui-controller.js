// UVS UI Controller - Bridges game engine with existing HTML

class UVSUIController {
    constructor() {
        this.game = window.uvsGame;
        this.abilityTiming = null; // Will be initialized when timing system loads
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeAbilityTiming();
        this.updateDisplay();
    }
    
    /**
     * Initialize the ability timing system
     */
    initializeAbilityTiming() {
        if (window.AbilityTimingSystem) {
            this.abilityTiming = new window.AbilityTimingSystem(this.game, this);
            console.log('🕰️ Ability Timing System initialized');
        } else {
            console.warn('⚠️ AbilityTimingSystem not available - loading...');
            // Try again after a short delay
            setTimeout(() => this.initializeAbilityTiming(), 100);
        }
    }

    setupEventListeners() {
        // No longer creating duplicate game-controls div
        // The HTML already has the clean game-controls div with our three essential buttons
        
        // Add hand display
        this.createHandDisplay();
    }

    createHandDisplay() {
        const gameBoard = document.querySelector('.game-board');
        if (gameBoard) {
            const handArea = document.createElement('div');
            handArea.id = 'hand-area';
            handArea.className = 'hand-area';
            handArea.innerHTML = `
                <h3>Your Hand</h3>
                <div id="hand-cards" class="hand-cards"></div>
            `;
            gameBoard.appendChild(handArea);
        }
    }

    startGame() {
        this.game.startGame();
        this.updateDisplay();
    }

    nextPhase() {
        this.game.nextPhase();
        this.updateDisplay();
    }

    nextStep() {
        this.game.nextStep();
        this.updateDisplay();
    }

    endTurn() {
        this.game.endTurn();
        this.updateDisplay();
    }
    
    /**
     * Test the symbol system
     */
    testSymbolSystem() {
        console.log('🧪 Testing Symbol System...');
        
        if (!this.game) {
            console.error('❌ Game not initialized');
            return;
        }
        
        // Test Player 1 symbols
        console.log('👤 Player 1 Symbols:');
        const player1Symbols = this.game.getPlayerSymbols(0);
        console.log('   Primary Symbols:', player1Symbols.primarySymbols);
        console.log('   Character Symbols:', player1Symbols.characterSymbols);
        console.log('   Attuned Symbols:', player1Symbols.attunedSymbols);
        console.log('   All Available:', player1Symbols.allAvailable);
        
        // Test Player 2 symbols
        console.log('👤 Player 2 Symbols:');
        const player2Symbols = this.game.getPlayerSymbols(1);
        console.log('   Primary Symbols:', player2Symbols.primarySymbols);
        console.log('   Character Symbols:', player2Symbols.characterSymbols);
        console.log('   Attuned Symbols:', player2Symbols.attunedSymbols);
        console.log('   All Available:', player2Symbols.allAvailable);
        
        // Test adding attuned symbols
        console.log('✨ Adding attuned symbols to Player 1...');
        this.game.addAttunedSymbols(0, ['fire', 'water']);
        
        // Test symbol validation with a sample card
        const sampleCard = {
            name: 'Test Card',
            symbols: ['fire', 'earth'],
            type: 'Action'
        };
        
        console.log('🧪 Testing symbol validation for sample card...');
        this.game.testSymbolValidation(0, sampleCard);
    }
    
    /**
     * Test the control check system
     */
    testControlCheck() {
        console.log('🧪 Testing Control Check System...');
        
        if (!this.game) {
            console.error('❌ Game not initialized');
            return;
        }
        
        // Test control check with different difficulties
        console.log('🎲 Testing control check with difficulty 3...');
        const checkResult1 = this.game.makeControlCheck(0, 3);
        console.log('   Result:', checkResult1);
        
        // Test with higher difficulty
        console.log('🎲 Testing control check with difficulty 5...');
        const checkResult2 = this.game.makeControlCheck(0, 5);
        console.log('   Result:', checkResult2);
        
        // Test failed check handling
        if (!checkResult2.success) {
            console.log('🔄 Testing failed control check handling...');
            const canPayCost = this.game.handleFailedControlCheck(0, checkResult2, { id: 'test_card' });
            console.log('   Can pay cost:', canPayCost);
        }
        
        // Show current player state
        const player = this.game.players[0];
        console.log('👤 Player 1 current state:');
        console.log('   Deck cards:', player.deck.cards.length);
        console.log('   Card pool:', player.cardPool.cards.length);
        console.log('   Ready foundations:', player.getReadyCards().length);
    }
    
    /**
     * Request foundation selection for Stun keyword effect
     */
    requestStunFoundationSelection(requiredCount, defender) {
        console.log('🛡️ Stun Effect: Defender must select ' + requiredCount + ' foundation(s) to commit');
        
        // Create stun selection UI
        this.showStunFoundationSelection(requiredCount, defender);
    }
    
    /**
     * Show the foundation selection UI for Stun effect
     */
    showStunFoundationSelection(requiredCount, defender) {
        // Create overlay for stun selection
        const overlay = document.createElement('div');
        overlay.id = 'stun-selection-overlay';
        overlay.className = 'stun-selection-overlay';
        
        overlay.innerHTML = `
            <div class="stun-selection-panel">
                <h3>🛡️ Stun Effect</h3>
                <p>You must commit <strong>${requiredCount}</strong> foundation(s) to resolve this effect.</p>
                <p>Click on the foundations you want to commit:</p>
                
                <div class="foundation-selection-area">
                    <div class="ready-foundations">
                        <h4>Ready Foundations:</h4>
                        <div id="stun-foundation-options" class="foundation-options"></div>
                    </div>
                    
                    <div class="selected-foundations">
                        <h4>Selected (${this.stunSelectedCount || 0}/${requiredCount}):</h4>
                        <div id="stun-selected-foundations" class="selected-foundations-list"></div>
                    </div>
                </div>
                
                <div class="stun-selection-controls">
                    <button id="stun-confirm-btn" class="stun-confirm-btn" disabled>
                        Confirm Commit (${this.stunSelectedCount || 0}/${requiredCount})
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Initialize stun selection state
        this.stunSelectionState = {
            requiredCount: requiredCount,
            selectedFoundations: [],
            defender: defender
        };
        this.stunSelectedCount = 0;
        
        // Populate foundation options
        this.populateStunFoundationOptions();
        
        // Add event listeners
        this.setupStunSelectionEvents();
    }
    
    /**
     * Populate the foundation options for stun selection
     */
    populateStunFoundationOptions() {
        const foundationOptions = document.getElementById('stun-foundation-options');
        const defender = this.stunSelectionState.defender;
        
        if (!foundationOptions || !defender) return;
        
        // Get ready foundations
        const readyFoundations = defender.foundations.cards.filter(foundation => 
            foundation.ready && !foundation.committed
        );
        
        foundationOptions.innerHTML = readyFoundations.map(foundation => `
            <div class="foundation-option" data-foundation-id="${foundation.id}">
                <img src="${foundation.image_url || '/scraped_images/default.jpg'}" alt="${foundation.name}" class="foundation-image">
                <div class="foundation-name">${foundation.name}</div>
            </div>
        `).join('');
    }
    
    /**
     * Setup event listeners for stun foundation selection
     */
    setupStunSelectionEvents() {
        // Foundation selection clicks
        document.addEventListener('click', (e) => {
            if (e.target.closest('.foundation-option')) {
                const foundationOption = e.target.closest('.foundation-option');
                const foundationId = foundationOption.dataset.foundationId;
                this.toggleStunFoundationSelection(foundationId, foundationOption);
            }
        });
        
        // Confirm button
        const confirmBtn = document.getElementById('stun-confirm-btn');
        if (confirmBtn) {
            confirmBtn.addEventListener('click', () => this.confirmStunFoundationSelection());
        }
    }
    
    /**
     * Toggle foundation selection for stun effect
     */
    toggleStunFoundationSelection(foundationId, foundationElement) {
        const foundation = this.stunSelectionState.defender.foundations.cards.find(f => f.id === foundationId);
        if (!foundation) return;
        
        const isSelected = this.stunSelectionState.selectedFoundations.some(f => f.id === foundationId);
        
        if (isSelected) {
            // Deselect
            this.stunSelectionState.selectedFoundations = this.stunSelectionState.selectedFoundations.filter(f => f.id !== foundationId);
            foundationElement.classList.remove('selected');
            this.stunSelectedCount--;
        } else {
            // Select (if under limit)
            if (this.stunSelectedCount < this.stunSelectionState.requiredCount) {
                this.stunSelectionState.selectedFoundations.push(foundation);
                foundationElement.classList.add('selected');
                this.stunSelectedCount++;
            }
        }
        
        // Update UI
        this.updateStunSelectionUI();
    }
    
    /**
     * Update the stun selection UI
     */
    updateStunSelectionUI() {
        // Update selected count display
        const selectedFoundationsDiv = document.getElementById('stun-selected-foundations');
        if (selectedFoundationsDiv) {
            selectedFoundationsDiv.innerHTML = this.stunSelectionState.selectedFoundations.map(foundation => `
                <div class="selected-foundation">
                    <img src="${foundation.image_url || '/scraped_images/default.jpg'}" alt="${foundation.name}" class="foundation-image">
                    <div class="foundation-name">${foundation.name}</div>
                </div>
            `).join('');
        }
        
        // Update confirm button
        const confirmBtn = document.getElementById('stun-confirm-btn');
        if (confirmBtn) {
            const canConfirm = this.stunSelectedCount === this.stunSelectionState.requiredCount;
            confirmBtn.disabled = !canConfirm;
            confirmBtn.textContent = `Confirm Commit (${this.stunSelectedCount}/${this.stunSelectionState.requiredCount})`;
        }
    }
    
    /**
     * Confirm the stun foundation selection
     */
    confirmStunFoundationSelection() {
        if (this.stunSelectedCount !== this.stunSelectionState.requiredCount) {
            console.error('❌ Cannot confirm: wrong number of foundations selected');
            return;
        }
        
        console.log('✅ Stun foundation selection confirmed:', this.stunSelectionState.selectedFoundations.map(f => f.name));
        
        // Send selection back to game engine
        if (this.game && this.game.gameState && this.game.gameState.stunSelection) {
            this.game.completeStunSelection(this.stunSelectionState.selectedFoundations);
        }
        
        // Clean up UI
        this.cleanupStunSelection();
    }
    
    /**
     * Clean up stun selection UI
     */
    cleanupStunSelection() {
        // Remove overlay
        const overlay = document.getElementById('stun-selection-overlay');
        if (overlay) {
            overlay.remove();
        }
        
        // Clear state
        this.stunSelectionState = null;
        this.stunSelectedCount = 0;
        
        // Remove event listeners
        document.removeEventListener('click', this.setupStunSelectionEvents);
    }
    
    /**
     * Test the Attack Sequence system
     */
    testAttackSequence() {
        console.log('🧪 Testing Attack Sequence System...');
        
        if (!this.game) {
            console.error('❌ Game not initialized');
            return;
        }
        
        // Create a sample attack card
        const sampleAttack = {
            id: 'test_attack',
            name: 'Test Attack',
            type: 'attack',
            speed: 3,
            damage: 5,
            check: 2,
            keywords: ['Blitz'],
            enhance: 'E: +2 damage',
            block_zone: 'mid'
        };
        
        console.log('⚔️ Testing attack sequence with sample attack:', sampleAttack.name);
        console.log(`   Speed: ${sampleAttack.speed}, Damage: ${sampleAttack.damage}, Check: ${sampleAttack.check}`);
        console.log(`   Keywords: ${sampleAttack.keywords.join(', ')}`);
        
        // Simulate playing the attack card
        console.log('🎯 Simulating attack card play...');
        const result = this.game.playCard(sampleAttack, 0, 'mid');
        
        if (result) {
            console.log('✅ Attack card played successfully');
            console.log('🎯 Attack Sequence should now be running...');
        } else {
            console.error('❌ Failed to play attack card');
        }
    }
    
    /**
     * Test the End Phase Cleanup system
     */
    testEndPhaseCleanup() {
        console.log('🧪 Testing End Phase Cleanup System...');
        
        if (!this.game) {
            console.error('❌ Game not initialized');
            return;
        }
        
        // Add some test cards to player 1's card pool
        const player1 = this.game.players[0];
        const testCards = [
            { id: 'test_foundation', name: 'Test Foundation', type: 'foundation' },
            { id: 'test_asset', name: 'Test Asset', type: 'asset' },
            { id: 'test_action', name: 'Test Action', type: 'action' },
            { id: 'test_attack', name: 'Test Attack', type: 'attack' }
        ];
        
        console.log('📦 Adding test cards to Player 1 card pool...');
        testCards.forEach(card => {
            player1.cardPool.push(card);
            console.log(`   Added: ${card.name} (${card.type})`);
        });
        
        // Add some test cards to player 2's card pool
        const player2 = this.game.players[1];
        const testCards2 = [
            { id: 'test_card2_1', name: 'Player 2 Card 1', type: 'foundation' },
            { id: 'test_card2_2', name: 'Player 2 Card 2', type: 'action' }
        ];
        
        console.log('📦 Adding test cards to Player 2 card pool...');
        testCards2.forEach(card => {
            player2.cardPool.push(card);
            console.log(`   Added: ${card.name} (${card.type})`);
        });
        
        console.log('🧹 Testing End Phase Cleanup...');
        console.log(`   Player 1 card pool: ${player1.cardPool.length} cards`);
        console.log(`   Player 2 card pool: ${player2.cardPool.length} cards`);
        
        // Run the end phase cleanup
        this.game.endPhaseCleanup();
        
        // Show results
        console.log('📊 Cleanup Results:');
        console.log(`   Player 1 staging: ${player1.stage.cards.length} cards`);
        console.log(`   Player 1 discard: ${player1.discard.cards.length} cards`);
        console.log(`   Player 1 momentum: ${player1.momentum.cards.length} cards`);
        console.log(`   Player 2 discard: ${player2.discard.cards.length} cards`);
    }

    playCard(cardId) {
        const activePlayer = this.game.gameState.activePlayer;
        this.game.playCard(activePlayer, cardId, 'cardpool');
        this.updateDisplay();
    }

    updateDisplay() {
        console.log('🖥️ Updating UI display...');
        
        // Check for game over condition FIRST
        if (this.game.gameState.gameOver) {
            this.showGameOverScreen();
            return; // Don't update other UI elements if game is over
        }
        
        this.updatePlayerAreas();
        this.updateHandDisplay();
        this.updateGameInfo();
        this.updateAttackSequenceDisplay();
    }

    /**
     * Show game over screen
     */
    showGameOverScreen() {
        console.log(`🏆 GAME OVER - Winner: Player ${this.game.gameState.winner + 1}`);
        
        // Create game over overlay
        const existingOverlay = document.getElementById('game-over-overlay');
        if (existingOverlay) {
            existingOverlay.remove();
        }
        
        const overlay = document.createElement('div');
        overlay.id = 'game-over-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 3000;
            color: white;
            font-family: Arial, sans-serif;
        `;
        
        const winnerPlayer = this.game.gameState.winner;
        const loserPlayer = 1 - winnerPlayer;
        const winnerVitality = this.game.players[winnerPlayer].vitality;
        const loserVitality = this.game.players[loserPlayer].vitality;
        
        overlay.innerHTML = `
            <div style="text-align: center; padding: 50px; background: linear-gradient(135deg, #2c3e50, #34495e); border-radius: 20px; border: 3px solid #f1c40f;">
                <h1 style="font-size: 3em; margin-bottom: 20px; color: #f1c40f;">🏆 VICTORY! 🏆</h1>
                
                <div style="font-size: 2em; margin-bottom: 30px;">
                    <div style="color: #27ae60; font-weight: bold;">Player ${winnerPlayer + 1} Wins!</div>
                </div>
                
                <div style="font-size: 1.2em; margin-bottom: 30px; padding: 20px; background: rgba(0,0,0,0.3); border-radius: 10px;">
                    <div style="margin: 10px 0;">
                        <span style="color: #27ae60;">❤️ Player ${winnerPlayer + 1}:</span> ${winnerVitality} vitality
                    </div>
                    <div style="margin: 10px 0;">
                        <span style="color: #e74c3c;">💀 Player ${loserPlayer + 1}:</span> ${loserVitality} vitality
                    </div>
                </div>
                
                <div style="margin-top: 40px;">
                    <button onclick="location.reload()" 
                            style="padding: 15px 30px; font-size: 1.2em; background: #3498db; color: white; border: none; border-radius: 10px; cursor: pointer; margin: 10px;">
                        Play Again
                    </button>
                    <button onclick="window.close()" 
                            style="padding: 15px 30px; font-size: 1.2em; background: #95a5a6; color: white; border: none; border-radius: 10px; cursor: pointer; margin: 10px;">
                        Exit Game
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(overlay);
    }

    updatePlayerAreas() {
        this.game.players.forEach((player, index) => {
            const playerId = `player${index + 1}`;
            const playerArea = document.getElementById(playerId);
            
            if (playerArea) {
                console.log(`🎮 Updating ${playerId} area...`);
                
                // Update active state
                playerArea.classList.toggle('active', index === this.game.gameState.activePlayer);
                
                // Update zone displays with correct selectors for each player
                const prefix = index === 0 ? 'p1' : 'p2';
                this.updateZoneDisplay(playerArea, `${prefix}-deck`, player.deck, index);
                this.updateZoneDisplay(playerArea, `${prefix}-cardpool`, player.cardPool, index);
                this.updateZoneDisplay(playerArea, `${prefix}-assets`, player.assets, index);
                this.updateZoneDisplay(playerArea, `${prefix}-discard`, player.discard, index);
                this.updateZoneDisplay(playerArea, `${prefix}-character`, player.character, index);
                this.updateZoneDisplay(playerArea, `${prefix}-foundations`, player.foundations, index);
                this.updateZoneDisplay(playerArea, `${prefix}-momentum`, player.momentum, index);
                this.updateZoneDisplay(playerArea, `${prefix}-removed`, player.removed, index);
                // RFG zone removed - using 'removed' zone instead
                
                // Update zone counts
                this.updateZoneCount(`${prefix}-deck-count`, player.deck.cards.length);
                this.updateZoneCount(`${prefix}-pool-count`, player.cardPool.cards.length);
                this.updateZoneCount(`${prefix}-assets-count`, player.assets.cards.length);
                this.updateZoneCount(`${prefix}-discard-count`, player.discard.cards.length);
                this.updateZoneCount(`${prefix}-character-count`, player.character.cards.length);
                this.updateZoneCount(`${prefix}-foundations-count`, player.foundations.cards.length);
                this.updateZoneCount(`${prefix}-momentum-count`, player.momentum.cards.length);
                this.updateZoneCount(`${prefix}-removed-count`, player.removed.cards.length);
                // RFG zone removed - using 'removed' zone instead
                
                console.log(`✅ ${playerId} area updated`);
            } else {
                console.error(`❌ Player area ${playerId} not found`);
            }
        });
    }

    updateZoneDisplay(playerArea, zoneId, zone, playerIndex) {
        const zoneElement = document.getElementById(zoneId);
        if (zoneElement && zone && zone.cards) {
            console.log(`🎴 Updating zone ${zoneId} with ${zone.cards.length} cards`);
            
            if (zone.cards.length === 0) {
                zoneElement.innerHTML = '<div class="empty-zone">Empty</div>';
                return;
            }
            
            // Special handling for different zone types with proper stacking
            if (zoneId.includes('deck')) {
                // Deck zones - show single stacked card back with count
                const cardCount = zone.cards.length;
                zoneElement.innerHTML = `
                    <div class="card deck-card" data-zone="${zoneId}">
                        <div class="card-back">
                            <div class="deck-card-count">${cardCount}</div>
                        </div>
                    </div>
                `;
            } else if (zoneId.includes('momentum')) {
                // Momentum zones - show stacked upside down with top card visible
                const cardCount = zone.cards.length;
                if (cardCount > 0) {
                    const topCard = zone.cards[cardCount - 1];
                    const cardData = this.game.cardDatabase[topCard.id];
                    const cardImage = cardData.image_url || '/scraped_images/default.jpg';
                    
                    zoneElement.innerHTML = `
                        <div class="card momentum-card" data-card-id="${topCard.id}" data-zone="${zoneId}">
                            <img src="${cardImage}" alt="${cardData.name}" class="card-image momentum-image" 
                                 onclick="uiController.showCardPreview('${topCard.id}')" style="transform: rotate(180deg);">
                            <div class="momentum-card-count">${cardCount}</div>
                        </div>
                    `;
                } else {
                    zoneElement.innerHTML = '<div class="empty-zone">Empty Momentum</div>';
                }
            } else if (zoneId.includes('discard')) {
                // Discard zones - show stacked right side up with top card visible
                const cardCount = zone.cards.length;
                if (cardCount > 0) {
                    const topCard = zone.cards[cardCount - 1];
                    const cardData = this.game.cardDatabase[topCard.id];
                    const cardImage = cardData.image_url || '/scraped_images/default.jpg';
                    
                    zoneElement.innerHTML = `
                        <div class="card discard-card" data-card-id="${topCard.id}" data-zone="${zoneId}">
                            <img src="${cardImage}" alt="${cardData.name}" class="card-image discard-image" 
                                 onclick="uiController.showCardPreview('${topCard.id}')">
                            <div class="discard-card-count">${cardCount}</div>
                        </div>
                    `;
                } else {
                    zoneElement.innerHTML = '<div class="empty-zone">Empty Discard</div>';
                }
            } else if (zoneId.includes('character')) {
                // Character zones - show character card with clickable abilities
                if (zone.cards.length > 0) {
                    const character = zone.cards[0]; // Should only be one character
                    const cardData = this.game.cardDatabase[character.id];
                    const cardImage = cardData.image_url || '/scraped_images/default.jpg';
                    const playerIndex = zoneId.includes('p1') ? 0 : 1;
                    
                    zoneElement.innerHTML = `
                        <div class="card character-card" data-card-id="${character.id}" data-zone="${zoneId}">
                            <img src="${cardImage}" alt="${cardData.name}" class="card-image character-image" 
                                 onclick="uiController.handleCharacterClick('${character.id}', ${playerIndex})"
                                 oncontextmenu="uiController.showCardPreview('${character.id}'); return false;"
                                 title="Left-click to activate abilities, Right-click to preview">
                            <div class="character-vitality">❤️ ${this.game.players[playerIndex].vitality}</div>
                        </div>
                    `;
                } else {
                    zoneElement.innerHTML = '<div class="empty-zone">No Character</div>';
                }
            } else {
                // Normal zone rendering for all other zones
                zoneElement.innerHTML = zone.cards.map((card, cardIndex) => {
                    const cardData = this.game.cardDatabase[card.id] || card;
                    const cardName = cardData.name || 'Unknown Card';
                    const cardImage = cardData.image_url || '/scraped_images/default.jpg';
                    
                    return `
                        <div class="card-item" data-card-id="${card.id}" data-player="${playerIndex}" data-zone="${zoneId}">
                            <img src="${cardImage}" alt="${cardName}" class="card-image" 
                                 onclick="uiController.showCardPreview('${card.id}')">
                            <div class="card-name">${cardName}</div>
                        </div>
                    `;
                }).join('');
            }
        } else {
            console.log(`⚠️ Zone ${zoneId} not found or zone data missing`);
        }
    }

    updateZoneCount(countId, count) {
        const countElement = document.getElementById(countId);
        if (countElement) {
            countElement.textContent = count;
        }
    }

    showCardPreview(cardId) {
        console.log(`🔍 Showing card preview for: ${cardId}`);
        const cardData = this.game.cardDatabase[cardId];
        if (cardData) {
            const previewOverlay = document.getElementById('card-preview-overlay');
            const previewImage = document.getElementById('card-preview-image');
            
            if (previewOverlay && previewImage) {
                previewImage.src = cardData.image_url || '/scraped_images/default.jpg';
                previewOverlay.style.display = 'flex';
            }
        }
    }

    closeCardPreview() {
        const previewOverlay = document.getElementById('card-preview-overlay');
        if (previewOverlay) {
            previewOverlay.style.display = 'none';
        }
    }

    /**
     * Attempt to play a card following UVS rules
     * LEFT CLICK: Play card to card pool with control check
     */
    attemptPlayCard(cardId, playerIndex) {
        console.log(`🎯 === UVS CARD PLAY ATTEMPT ===`);
        console.log(`Card ID: ${cardId}, Player: ${playerIndex + 1}`);
        
        // Verify it's the active player's turn
        if (playerIndex !== this.game.gameState.activePlayer) {
            console.log('❌ Not your turn');
            return;
        }
        
        // Verify we're in a phase where cards can be played
        const currentPhase = this.game.gameState.phase;
        const currentAttack = this.game.gameState.currentAttack;
        
        const player = this.game.players[playerIndex];
        const cardData = this.game.cardDatabase[cardId];
        
        if (!cardData) {
            console.error(`❌ Card data not found for ID: ${cardId}`);
            return;
        }
        
        // Allow playing during normal combat phases and start phase
        if (currentPhase === 'Combat' || currentPhase === 'combat' || currentPhase === 'start') {
            // Normal card playing allowed
        } 
        // Allow playing enhance cards during enhance step
        else if (currentAttack && currentAttack.phase === 'enhance') {
            const cardType = cardData.card_type || cardData.type;
            const hasEnhanceAbility = this.hasEnhanceAbility(cardData);
            
            if (!hasEnhanceAbility && cardType !== 'Action') {
                console.log(`❌ Only enhance cards can be played during enhance step`);
                return;
            }
            console.log(`✅ Enhance card allowed during enhance step`);
        }
        // Allow playing block cards during block step
        else if (currentAttack && currentAttack.phase === 'block') {
            const cardType = cardData.card_type || cardData.type;
            const hasBlockAbility = cardData.text && cardData.text.includes('Block');
            
            if (!hasBlockAbility && cardType !== 'Action') {
                console.log(`❌ Only block cards can be played during block step`);
                return;
            }
            console.log(`✅ Block card allowed during block step`);
        }
        else {
            console.log(`❌ Cannot play cards during ${currentPhase} phase`);
            return;
        }
        
        // Find card in hand
        const cardIndex = player.hand.cards.findIndex(c => c.id === cardId);
        if (cardIndex === -1) {
            console.error(`❌ Card not found in hand: ${cardData.name}`);
            return;
        }
        
        console.log(`🃏 Attempting to play: ${cardData.name} (Difficulty: ${cardData.difficulty})`);
        
        // CRITICAL UVS RULE: Check if card type can be played during normal gameplay
        const cardType = cardData.card_type || cardData.type;
        if (cardType === 'Action') {
            // Actions can only be played during attack sequences as enhances
            const inAttackSequence = this.game.gameState.currentAttack && 
                                   (this.game.gameState.currentAttack.phase === 'enhance' || 
                                    this.game.gameState.currentAttack.phase === 'block');
            
            if (!inAttackSequence) {
                console.log(`❌ Actions can only be played during attack sequences (as enhances or blocks)`);
                alert(`Cannot play ${cardData.name}!\n\nActions can only be played during attack sequences as enhances or blocks.`);
                return;
            }
        }
        
        // Check card pool limit (10 cards max)
        if (player.cardPool.cards.length >= 10) {
            alert('Card Pool is full (max 10 cards)!');
            return;
        }
        
        // Check if deck has cards for control check
        if (player.deck.cards.length === 0) {
            alert('Cannot play card: No cards in deck for control check!');
            return;
        }
        
        // Calculate required difficulty (progressive difficulty)
        const baseDifficulty = cardData.difficulty || 0;
        const progressiveDifficulty = player.cardPool.cards.length;
        const requiredDifficulty = baseDifficulty + progressiveDifficulty;
        
        console.log(`🎯 Control Check Required: ${requiredDifficulty} (${baseDifficulty} base + ${progressiveDifficulty} progressive)`);
        
        // Perform control check by discarding top card of deck
        const checkCard = player.deck.cards.pop(); // Remove top card
        player.discard.cards.push(checkCard); // Add to discard
        
        const checkCardData = this.game.cardDatabase[checkCard.id];
        const controlValue = checkCardData.check || checkCardData.control || 0;
        
        console.log(`🎲 Control Check: ${checkCardData.name} (${controlValue}) vs ${requiredDifficulty}`);
        
        // Determine if check passes
        if (controlValue >= requiredDifficulty) {
            // CHECK PASSES - Play the card
            const playedCard = player.hand.cards.splice(cardIndex, 1)[0];
            player.cardPool.cards.push(playedCard);
            
            console.log(`✅ CHECK PASSED! ${cardData.name} played to card pool`);
            
            // Check if this is an attack card - start attack sequence
            const cardType = cardData.card_type || cardData.type;
            console.log(`🔍 DEBUG: Card type detected as: "${cardType}" for card: ${cardData.name}`);
            
            if (cardType === 'Attack' || cardType === 'attack') {
                console.log(`⚔️ ATTACK CARD PLAYED - Starting Attack Sequence!`);
                alert(`Check passed! ${checkCardData.name} (${controlValue}) ≥ ${requiredDifficulty}.\n${cardData.name} played successfully!\n\nSTARTING ATTACK SEQUENCE!`);
                
                // CRITICAL: Execute card abilities before starting attack sequence
                this.executeCardAbilities(cardData, playedCard, playerIndex);
                
                // Start the attack sequence
                this.game.startAttackSequence(playedCard, playerIndex);
                
                // Update UI to show attack sequence
                this.updateDisplay();
                
            } else {
                alert(`Check passed! ${checkCardData.name} (${controlValue}) ≥ ${requiredDifficulty}.\n${cardData.name} played successfully!`);
                
                // CRITICAL: Execute card abilities after successful play
                this.executeCardAbilities(cardData, playedCard, playerIndex);
                
                // Update UI
                this.updateDisplay();
            }
            
        } else {
            // CHECK FAILED - OFFER FOUNDATION COMMITTING
            const shortfall = requiredDifficulty - controlValue;
            console.log(`❌ CHECK FAILED! Need ${shortfall} more control - offering foundation committing`);
            console.log(`💡 FOUNDATION RULE: Each foundation committed adds +1 to control check`);
            
            // Show foundation committing UI
            this.showFoundationCommittingUI(cardData, checkCardData, controlValue, requiredDifficulty, shortfall, {
                playedCard: { id: cardId, index: cardIndex },
                checkCard: checkCard,
                playerIndex: playerIndex
            });
        }
    }

    /**
     * Execute all abilities on a card after it's successfully played
     * CRITICAL: This is where card abilities actually activate with proper timing
     */
    executeCardAbilities(cardData, playedCard, playerIndex) {
        console.log(`🎯 === EXECUTING CARD ABILITIES WITH TIMING ===`);
        console.log(`Card: ${cardData.name}, Player: ${playerIndex + 1}`);
        
        if (!cardData) {
            console.warn('⚠️ No card data provided for ability execution');
            return;
        }
        
        // Use the advanced timing system if available
        if (this.abilityTiming) {
            console.log('🕰️ Using Advanced Ability Timing System');
            
            // Register card abilities in the timing system
            this.abilityTiming.registerCardAbilities(cardData, playedCard, playerIndex, 'cardpool');
            
            // Trigger the card_played event for any response abilities
            this.abilityTiming.triggerEvent('card_played', {
                cardData: cardData,
                cardInstance: playedCard,
                playerIndex: playerIndex,
                zone: 'cardpool'
            });
            
        } else {
            console.warn('⚠️ Timing system not available, using fallback');
            this.executeCardAbilitiesFallback(cardData, playedCard, playerIndex);
        }
    }
    
    /**
     * Fallback ability execution (legacy method)
     */
    executeCardAbilitiesFallback(cardData, playedCard, playerIndex) {
        // Parse all abilities on the card
        let parsedAbilities = null;
        if (window.generalizedCardAbilitySystem && typeof window.generalizedCardAbilitySystem.parseCardAbilities === 'function') {
            parsedAbilities = window.generalizedCardAbilitySystem.parseCardAbilities(cardData);
            console.log('🔍 Parsed abilities:', parsedAbilities);
        } else {
            console.warn('⚠️ Generalized Card Ability System not available');
            return;
        }
        
        if (!parsedAbilities || !parsedAbilities.abilities) {
            console.log('ℹ️ No abilities found on card');
            return;
        }
        
        // Execute each ability based on its type and timing
        Object.entries(parsedAbilities.abilities).forEach(([abilityKey, ability]) => {
            console.log(`🎯 Processing ability: ${abilityKey}`);
            
            // Determine when this ability should trigger
            const shouldTriggerNow = this.shouldAbilityTriggerOnPlay(ability, cardData);
            
            if (shouldTriggerNow) {
                console.log(`⚡ Triggering ability: ${ability.type || 'Unknown'}`);
                this.executeAbility(cardData, ability, playerIndex);
            } else {
                console.log(`⏳ Ability will trigger later: ${ability.type || 'Unknown'}`);
            }
        });
        
        // Handle keyword abilities
        if (parsedAbilities.keywords && parsedAbilities.keywords.length > 0) {
            parsedAbilities.keywords.forEach(keyword => {
                console.log(`🔥 Processing keyword: ${keyword}`);
                this.executeKeywordAbility(cardData, keyword, playerIndex);
            });
        }
    }
    
    /**
     * Determine if an ability should trigger when the card is played
     */
    shouldAbilityTriggerOnPlay(ability, cardData) {
        if (!ability || !ability.type) return false;
        
        const abilityType = ability.type.toLowerCase();
        const cardType = (cardData.card_type || cardData.type || '').toLowerCase();
        
        // Form abilities trigger immediately when played
        if (abilityType === 'form' || abilityType === 'f') {
            return true;
        }
        
        // Static abilities are always active (but don't "trigger")
        if (abilityType === 'static' || abilityType === 'continuous') {
            return false; // They're active but don't need execution
        }
        
        // Enhance and Response abilities trigger during specific phases
        if (abilityType === 'enhance' || abilityType === 'e') {
            return false; // Trigger during attack sequences
        }
        
        if (abilityType === 'response' || abilityType === 'r') {
            return false; // Trigger in response to events
        }
        
        return false;
    }
    
    /**
     * Execute a single ability
     */
    executeAbility(cardData, ability, playerIndex) {
        try {
            if (window.generalizedCardAbilitySystem && typeof window.generalizedCardAbilitySystem.executeAbility === 'function') {
                const result = window.generalizedCardAbilitySystem.executeAbility(cardData, ability, this.game, playerIndex);
                
                if (result && result.success) {
                    console.log(`✅ Ability executed successfully: ${ability.type}`);
                } else {
                    console.log(`❌ Ability execution failed: ${result?.error || 'Unknown error'}`);
                }
            } else {
                console.warn('⚠️ Cannot execute ability - system not available');
            }
        } catch (error) {
            console.error('💥 Error executing ability:', error);
        }
    }
    
    /**
     * Execute keyword abilities
     */
    executeKeywordAbility(cardData, keyword, playerIndex) {
        try {
            if (window.generalizedCardAbilitySystem) {
                const keywordMethod = window.generalizedCardAbilitySystem.keywordAbilities[keyword.toLowerCase()];
                if (typeof keywordMethod === 'function') {
                    console.log(`🔥 Executing keyword: ${keyword}`);
                    keywordMethod(cardData, this.game, playerIndex);
                } else {
                    console.warn(`⚠️ Keyword handler not found: ${keyword}`);
                }
            }
        } catch (error) {
            console.error(`💥 Error executing keyword ${keyword}:`, error);
        }
    }

    /**
     * Handle card click from player's hand
     * Integrates with the generalized card ability system
     * ENFORCES UFS TIMING RULES FOR KEYWORD ABILITIES
     */
    handleCardClick(cardId, playerIndex) {
        console.log(`🎯 === SMART CARD CLICK HANDLER ===`);
        console.log(`Card ID: ${cardId}, Player: ${playerIndex + 1}`);
        
        // Step 1: Identify the card and current game state
        console.log(`🔍 DEBUG: playerIndex=${playerIndex}, activePlayer=${this.game.gameState.activePlayer}, phase=${this.game.gameState.phase}`);
        
        // Special handling for mulligan phase - allow interaction during mulligan
        if (this.game.gameState.phase === 'mulligan') {
            console.log('🔄 MULLIGAN PHASE: Allowing card interaction for mulligan decisions');
            // During mulligan, show card preview but also allow mulligan actions
            this.showCardPreview(cardId);
            return;
        }
        
        if (playerIndex !== this.game.gameState.activePlayer) {
            console.log('❌ Not your turn - showing card preview instead');
            this.showCardPreview(cardId);
            return;
        }
        
        const player = this.game.players[playerIndex];
        const cardData = this.game.cardDatabase[cardId] || player.hand.cards.find(card => card.id === cardId);
        
        if (!cardData) {
            console.error('❌ Card not found in hand or database');
            return;
        }
        
        console.log(`🃏 Card: ${cardData.name} (${cardData.type})`);
        console.log(`🎮 Game State: ${this.game.gameState.phase} Phase, ${this.game.gameState.step} Step`);
        
        // Step 2: Parse card abilities using generalized system
        if (!window.generalizedCardAbilitySystem) {
            console.error('❌ Generalized card ability system not loaded');
            alert('Card ability system not available');
            return;
        }
        
        let parsedAbilities;
        try {
            console.log('🔍 Parsing card abilities...');
            parsedAbilities = window.generalizedCardAbilitySystem.parseCardAbilities(cardData);
            console.log('✅ Parsed abilities:', parsedAbilities);
        } catch (error) {
            console.error('❌ Error parsing card abilities:', error);
            alert(`Error parsing abilities for "${cardData.name}"`);
            return;
        }
        
        // Step 3: Determine which abilities are currently legal
        const currentGameState = {
            phase: this.game.gameState.phase,
            step: this.game.gameState.step,
            activePlayer: this.game.gameState.activePlayer,
            currentAttack: this.game.gameState.currentAttack,
            turn: this.game.gameState.turn
        };
        
        console.log('🔍 Determining legal abilities for current game state...');
        
        // Extract abilities array from parsed structure
        const abilitiesArray = parsedAbilities.abilities ? Object.values(parsedAbilities.abilities) : [];
        console.log('🔍 DEBUG: Extracted abilities array:', abilitiesArray);
        
        const legalAbilities = this.determineLegalAbilities(abilitiesArray, currentGameState, cardData);
        
        if (legalAbilities.length === 0) {
            console.log('❌ No legal abilities available for this card in current game state');
            const phaseInfo = this.getCurrentGamePhase();
            alert(`"${cardData.name}" has no abilities that can be activated during ${phaseInfo}.\n\nCard abilities found:\n${this.formatAbilitiesForDisplay(parsedAbilities)}`);
            this.showCardPreview(cardId);
            return;
        }
        
        // Step 4: Present player with legal ability choices
        console.log(`✅ Found ${legalAbilities.length} legal abilities`);
        this.presentAbilityChoices(cardData, legalAbilities, playerIndex);
    }
    
    /**
     * Determine which abilities are legal in the current game state
     */
    determineLegalAbilities(parsedAbilities, gameState, cardData) {
        const legalAbilities = [];
        
        parsedAbilities.forEach((ability, index) => {
            const isLegal = this.isAbilityLegal(ability, gameState, cardData);
            if (isLegal) {
                legalAbilities.push({
                    ...ability,
                    index: index,
                    reason: this.getLegalityReason(ability, gameState)
                });
            } else {
                console.log(`❌ Ability "${ability.type}" not legal: ${this.getIllegalityReason(ability, gameState)}`);
            }
        });
        
        return legalAbilities;
    }
    
    /**
     * Check if a specific ability is legal in current game state
     */
    isAbilityLegal(ability, gameState, cardData) {
        // Form abilities: Can be played during Combat Phase, Main Step
        if (ability.type === 'form') {
            return gameState.phase === 'Combat' && gameState.step === 'Main';
        }
        
        // Enhance abilities: Only during Enhance Step of attack sequence
        if (ability.type === 'enhance' || ability.isEnhance) {
            return gameState.currentAttack && gameState.currentAttack.phase === 'enhance';
        }
        
        // Response abilities: Can be played during appropriate timing windows
        if (ability.type === 'response') {
            // For now, allow responses during Combat phase
            return gameState.phase === 'Combat';
        }
        
        // Static abilities: Always active (not clickable)
        if (ability.type === 'static') {
            return false; // Static abilities don't need to be activated
        }
        
        // Keyword abilities: Only during Enhance Step
        if (ability.keyword) {
            return gameState.currentAttack && gameState.currentAttack.phase === 'enhance';
        }
        
        // Default: Allow during Combat phase
        return gameState.phase === 'Combat';
    }
    
    /**
     * Present the player with legal ability choices
     */
    presentAbilityChoices(cardData, legalAbilities, playerIndex) {
        console.log('🎯 Presenting ability choices to player...');
        
        if (legalAbilities.length === 1) {
            // Only one legal ability - activate it directly
            const ability = legalAbilities[0];
            console.log(`✅ Only one legal ability: ${ability.type} - activating directly`);
            this.activateAbility(cardData, ability, playerIndex);
        } else {
            // Multiple abilities - show choice dialog
            this.showAbilityChoiceDialog(cardData, legalAbilities, playerIndex);
        }
    }
    
    /**
     * Show dialog for choosing between multiple abilities
     */
    showAbilityChoiceDialog(cardData, legalAbilities, playerIndex) {
        console.log('🎯 Showing ability choice dialog...');
        
        let choiceText = `"${cardData.name}" has multiple abilities you can activate:\n\n`;
        
        legalAbilities.forEach((ability, index) => {
            choiceText += `${index + 1}. ${ability.type.toUpperCase()}`;
            if (ability.keyword) {
                choiceText += ` (${ability.keyword})`;
            }
            if (ability.cost) {
                choiceText += ` - Cost: ${ability.cost}`;
            }
            if (ability.effect) {
                const effectText = ability.effect.length > 50 ? 
                    ability.effect.substring(0, 50) + '...' : 
                    ability.effect;
                choiceText += ` - ${effectText}`;
            }
            choiceText += `\n`;
        });
        
        choiceText += `\nWhich ability would you like to activate? (1-${legalAbilities.length})`;
        
        const choice = prompt(choiceText);
        const choiceIndex = parseInt(choice) - 1;
        
        if (choiceIndex >= 0 && choiceIndex < legalAbilities.length) {
            const selectedAbility = legalAbilities[choiceIndex];
            console.log(`✅ Player chose ability: ${selectedAbility.type}`);
            this.activateAbility(cardData, selectedAbility, playerIndex);
        } else {
            console.log('❌ Invalid choice or cancelled');
        }
    }
    
    /**
     * Activate the chosen ability
     */
    activateAbility(cardData, ability, playerIndex) {
        console.log(`🎯 === ACTIVATING ABILITY ===`);
        console.log(`Card: ${cardData.name}, Ability: ${ability.type}, Player: ${playerIndex + 1}`);
        
        try {
            // Use the generalized card ability system to execute the ability
            const result = window.generalizedCardAbilitySystem.executeAbility(cardData, ability, this.game, playerIndex);
            
            if (result.success) {
                console.log('✅ Ability activated successfully');
                
                // Update the display
                this.updateDisplay();
                
                // Show success message
                alert(`✅ "${cardData.name}" ${ability.type} ability activated!`);
            } else {
                console.log('❌ Failed to activate ability:', result.message);
                alert(`❌ Failed to activate ability: ${result.message}`);
            }
            
        } catch (error) {
            console.error('❌ Error activating ability:', error);
            alert(`Error activating ability: ${error.message}`);
        }
    }
    
    /**
     * Format abilities for display in error messages
     */
    formatAbilitiesForDisplay(abilities) {
        if (!abilities || abilities.length === 0) {
            return 'No abilities found';
        }
        
        return abilities.map(ability => {
            let text = `• ${ability.type.toUpperCase()}`;
            if (ability.keyword) text += ` (${ability.keyword})`;
            return text;
        }).join('\n');
    }
    
    /**
     * Get reason why an ability is legal
     */
    getLegalityReason(ability, gameState) {
        if (ability.type === 'form') return 'Form abilities can be played during Combat Phase';
        if (ability.type === 'enhance' || ability.isEnhance) return 'Enhance abilities can be played during Enhance Step';
        if (ability.type === 'response') return 'Response abilities can be played during Combat Phase';
        return 'Ability is legal in current game state';
    }
    
    /**
     * Get reason why an ability is not legal
     */
    getIllegalityReason(ability, gameState) {
        if (ability.type === 'enhance' || ability.isEnhance) {
            if (!gameState.currentAttack) return 'No active attack sequence';
            if (gameState.currentAttack.phase !== 'enhance') return 'Not in Enhance Step';
        }
        if (ability.type === 'form' && gameState.phase !== 'Combat') return 'Not in Combat Phase';
        return 'Timing restriction';
    }
    
    /**
     * Check if a card is legal to play in the current game phase
     */
    isCardLegalToPlay(cardData, playerIndex) {
        const gameState = this.game.gameState;
        const currentPhase = gameState.turnPhase?.currentPhase || 'unknown';
        const currentStep = gameState.turnPhase?.currentStep || 'unknown';
        
        console.log(`🔍 Checking legality: ${cardData.name} in ${currentPhase}/${currentStep}`);
        
        // Basic phase restrictions based on UVS rules
        switch (currentPhase) {
            case 'Ready':
                // In Ready phase, only certain cards can be played
                if (cardData.type === 'Action' && this.hasFormAbility(cardData)) {
                    return true; // Action cards with Form abilities can be played
                }
                return false; // Most cards can't be played in Ready phase
                
            case 'Combat':
                // In Combat phase, most cards can be played
                if (this.isCombatPhaseLegal(cardData, currentStep)) {
                    return true;
                }
                return false;
                
            case 'End':
                // In End phase, limited card playing
                if (cardData.type === 'Action' && this.hasResponseAbility(cardData)) {
                    return true; // Response abilities can be played
                }
                return false;
                
            default:
                console.log(`⚠️ Unknown phase: ${currentPhase}`);
                return false;
        }
    }
    
    /**
     * Check if card is legal to play during Combat phase
     */
    isCombatPhaseLegal(cardData, currentStep) {
        switch (currentStep) {
            case 'Enhance':
                // During Enhance step, only Enhance abilities can be played
                if (this.hasEnhanceAbility(cardData)) {
                    return true;
                }
                return false;
                
            case 'Attack':
                // During Attack step, attacks and Forms can be played
                if (cardData.type === 'Attack' || this.hasFormAbility(cardData)) {
                    return true;
                }
                return false;
                
            case 'Block':
                // During Block step, blocks and Responses can be played
                if (this.hasBlockAbility(cardData) || this.hasResponseAbility(cardData)) {
                    return true;
                }
                return false;
                
            default:
                // In other combat steps, most cards can be played
                return true;
        }
    }
    
    /**
     * Check if card has Form ability
     */
    hasFormAbility(cardData) {
        if (!cardData.text) return false;
        return cardData.text.includes('[F]') || cardData.text.includes('F ');
    }
    
    /**
     * Check if card has Enhance ability
     */
    hasEnhanceAbility(cardData) {
        if (!cardData.text) return false;
        return cardData.text.includes('[E]') || cardData.text.includes('E ');
    }
    
    /**
     * Check if card has Response ability
     */
    hasResponseAbility(cardData) {
        if (!cardData.text) return false;
        return cardData.text.includes('[R]') || cardData.text.includes('R ');
    }
    
    /**
     * Check if card has Block ability
     */
    hasBlockAbility(cardData) {
        if (!cardData.text) return false;
        return cardData.text.includes('block') || cardData.text.includes('Block');
    }
    
    /**
     * Execute the play card action
     */
    executePlayCard(cardData, playerIndex) {
        console.log(`🎭 Executing play card action for ${cardData.name}`);
        
        try {
            // Use the game engine's executeAction method
            if (this.game.executeAction) {
                const actionData = {
                    actionType: 'play_card',
                    card: cardData,
                    playerIndex: playerIndex,
                    zone: this.determineTargetZone(cardData)
                };
                
                console.log(`🎭 Action data:`, actionData);
                
                const result = this.game.executeAction('play_card', actionData);
                
                if (result) {
                    console.log(`✅ Successfully played ${cardData.name}`);
                    this.updateDisplay(); // Refresh the display
                } else {
                    console.log(`❌ Failed to play ${cardData.name}`);
                }
            } else {
                // Fallback to direct method call
                this.playCard(cardData.id);
            }
        } catch (error) {
            console.error(`❌ Error executing play card action:`, error);
        }
    }
    
    /**
     * Determine the target zone for a played card
     */
    determineTargetZone(cardData) {
        switch (cardData.type) {
            case 'Attack':
                return 'cardPool'; // Attacks go to card pool first
            case 'Foundation':
            case 'Asset':
                return 'stagingArea'; // Foundations and Assets go to staging area
            case 'Action':
                return 'cardPool'; // Actions go to card pool
            case 'Character':
                return 'stagingArea'; // Characters go to staging area
            default:
                return 'cardPool'; // Default to card pool
        }
    }

    updateHandDisplay() {
        if (this.game.gameState && this.game.gameState.gameStarted) {
            console.log('🎴 Updating hand display in separate player hand areas...');
            
            this.game.players.forEach((player, index) => {
                const playerName = `Player ${index + 1}`;
                const isActive = index === this.game.gameState.activePlayer;
                const activeClass = isActive ? 'active-hand' : '';
                
                // Find the correct hand container for this player
                const handContainerId = index === 0 ? 'p1-hand' : 'p2-hand';
                const handContainer = document.getElementById(handContainerId);
                
                if (handContainer) {
                    handContainer.innerHTML = `
                        <div class="player-hand ${activeClass}">
                            <div class="hand-cards-container">
                                ${player.hand.cards.map(card => {
                                    const cardData = this.game.cardDatabase[card.id] || card;
                                    const cardName = cardData.name || 'Unknown Card';
                                    const cardImage = cardData.image_url || '/scraped_images/default.jpg';
                                    
                                    // Add click handlers for card interaction
                                    const leftClickHandler = isActive ? 
                                        `onclick="uiController.attemptPlayCard('${card.id}', ${index})"` : 
                                        `onclick="uiController.showCardPreview('${card.id}')"`;
                                    const rightClickHandler = `oncontextmenu="uiController.showCardPreview('${card.id}'); return false;"`;
                                    
                                    return `
                                        <div class="hand-card-item" data-card-id="${card.id}" data-player="${index}">
                                            <img src="${cardImage}" alt="${cardName}" class="hand-card-image" 
                                                 ${leftClickHandler} ${rightClickHandler}>
                                            <div class="hand-card-name">${cardName}</div>
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                    `;
                    console.log(`✅ ${playerName} hand updated in ${handContainerId} (${player.hand.cards.length} cards)`);
                } else {
                    console.warn(`⚠️ Hand container ${handContainerId} not found for ${playerName}`);
                }
            });
        } else {
            console.log('⚠️ Hand display not ready or game not started');
        }
    }

    updateGameInfo() {
        const gameInfo = document.querySelector('.game-info');
        if (gameInfo) {
            let phaseText = this.game.gameState.phase;
            let activePlayerText = `Player ${this.game.gameState.activePlayer + 1}`;
            
            // Special handling for mulligan phase
            if (this.game.gameState.phase === 'mulligan') {
                const currentMulligan = this.game.gameState.currentMulliganPlayer;
                const decisions = this.game.gameState.mulliganDecisions;
                
                if (currentMulligan !== undefined) {
                    activePlayerText = `Player ${currentMulligan + 1} (Mulligan Decision)`;
                }
                
                if (decisions && decisions[0] !== null && decisions[1] !== null) {
                    phaseText = 'Mulligan Complete';
                    activePlayerText = `Ready for Turn 1`;
                }
            }
            
            // Get player vitality
            const player1Vitality = this.game.players[0].vitality || 0;
            const player2Vitality = this.game.players[1].vitality || 0;
            
            gameInfo.innerHTML = `
                <div>Turn: ${this.game.gameState.turn}</div>
                <div>Phase: ${phaseText}</div>
                <div>Step: ${this.game.gameState.step}</div>
                <div>Active Player: ${activePlayerText}</div>
                <div class="player-vitality" style="margin-top: 10px; padding: 8px; background: rgba(0,0,0,0.2); border-radius: 5px;">
                    <div style="color: #27ae60; font-weight: bold;">❤️ Player 1: ${player1Vitality}</div>
                    <div style="color: #e74c3c; font-weight: bold;">❤️ Player 2: ${player2Vitality}</div>
                </div>
            `;
        }
        
        // Also update the phase display in the header
        const phaseDisplay = document.querySelector('.game-phase');
        const stepDisplay = document.querySelector('.game-step');
        const turnDisplay = document.querySelector('.game-turn');
        const activePlayerDisplay = document.querySelector('.active-player');
        
        if (phaseDisplay) phaseDisplay.innerHTML = `<strong>Phase:</strong> ${this.game.gameState.phase}`;
        if (stepDisplay) stepDisplay.innerHTML = `<strong>Step:</strong> ${this.game.gameState.step}`;
        if (turnDisplay) turnDisplay.innerHTML = `<strong>Turn:</strong> ${this.game.gameState.turn}`;
        if (activePlayerDisplay) activePlayerDisplay.innerHTML = `<strong>Active Player:</strong> Player ${this.game.gameState.activePlayer + 1}`;
    }
    
    /**
     * Check if a card has keyword abilities (Stun, Powerful, Multiple, etc.)
     */
    hasKeywordAbilities(cardData) {
        if (!cardData || !cardData.keywords) return false;
        
        const keywords = cardData.keywords.toLowerCase();
        const keywordAbilities = ['stun:', 'powerful:', 'multiple:', 'breaker:', 'ranged', 'throw', 'reversal'];
        
        return keywordAbilities.some(keyword => keywords.includes(keyword));
    }
    
    /**
     * Check if the Enhance Step is currently active
     */
    isEnhanceStepActive() {
        if (!this.game || !this.game.gameState) return false;
        
        // Check if we're in an attack sequence and specifically in the enhance step
        const currentAttack = this.game.gameState.currentAttack;
        if (!currentAttack) return false;
        
        return currentAttack.phase === 'enhance';
    }
    
    /**
     * Get the current game phase for display purposes
     */
    getCurrentGamePhase() {
        if (!this.game || !this.game.gameState) return 'Unknown';
        
        const currentAttack = this.game.gameState.currentAttack;
        if (currentAttack) {
            return `Attack Sequence - ${currentAttack.phase} Step`;
        }
        
        return `${this.game.gameState.phase} Phase`;
    }

    /**
     * Update attack sequence display
     */
    updateAttackSequenceDisplay() {
        let attackSequenceElement = document.getElementById('attack-sequence');
        if (!attackSequenceElement) {
            console.log('⚠️ Attack sequence element not found - creating it');
            this.createAttackSequenceElement();
            attackSequenceElement = document.getElementById('attack-sequence');
        }

        const currentAttack = this.game.gameState.currentAttack;
        
        if (!currentAttack) {
            // No active attack - hide the display
            attackSequenceElement.style.display = 'none';
            return;
        }

        // Show attack sequence display
        attackSequenceElement.style.display = 'block';
        
        const attackData = currentAttack.data;
        const attacker = currentAttack.attacker + 1;
        const defender = currentAttack.defender + 1;
        const phase = currentAttack.phase;
        const step = currentAttack.step;
        
        // Calculate current stats with enhancements
        const currentSpeed = (attackData.speed || 0) + (currentAttack.speedModifier || 0);
        const currentDamage = (attackData.damage || 0) + (currentAttack.damageModifier || 0);
        
        attackSequenceElement.innerHTML = `
            <div class="attack-sequence-header">
                <h3>⚔️ ATTACK SEQUENCE</h3>
                <div class="attack-info">
                    <div class="attack-card">${attackData.name}</div>
                    <div class="attack-stats">Speed: ${currentSpeed} | Damage: ${currentDamage}</div>
                </div>
            </div>
            
            <div class="attack-flow">
                <div class="attack-participants">
                    <div class="attacker">Attacker: Player ${attacker}</div>
                    <div class="defender">Defender: Player ${defender}</div>
                </div>
                
                <div class="attack-phase">
                    <div class="phase-indicator">Phase: ${phase.toUpperCase()}</div>
                    <div class="step-indicator">Step: ${step}</div>
                </div>
                
                ${this.renderAttackSequenceControls(currentAttack)}
            </div>
        `;
    }

    /**
     * Create attack sequence element if it doesn't exist
     */
    createAttackSequenceElement() {
        const gameContainer = document.querySelector('.game-container') || document.body;
        const attackSequenceElement = document.createElement('div');
        attackSequenceElement.id = 'attack-sequence';
        attackSequenceElement.className = 'attack-sequence-display';
        attackSequenceElement.style.display = 'none';
        attackSequenceElement.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0,0,0,0.9);
            color: white;
            padding: 20px;
            border-radius: 10px;
            border: 3px solid #e74c3c;
            z-index: 1000;
            min-width: 400px;
            text-align: center;
        `;
        gameContainer.appendChild(attackSequenceElement);
    }

    /**
     * Render attack sequence control buttons
     */
    renderAttackSequenceControls(attack) {
        const phase = attack.phase;
        
        if (phase === 'enhance') {
            return `
                <div class="attack-controls">
                    <button id="pass-enhance" onclick="uiController.handlePassEnhance()" 
                            style="padding: 10px 20px; margin: 5px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Pass Enhance
                    </button>
                </div>
                <div class="enhance-info">
                    <p>Enhance Step: Players can play enhances to modify this attack</p>
                    <p><em>Play enhance cards from hand or pass to continue</em></p>
                </div>
            `;
        } else if (phase === 'block') {
            return `
                <div class="attack-controls">
                    <button id="pass-block" onclick="uiController.handlePassBlock()"
                            style="padding: 10px 20px; margin: 5px; background: #e67e22; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        No Block
                    </button>
                </div>
                <div class="block-info">
                    <p>Block Step: Defender can choose to block this attack</p>
                    <p><em>Play block cards from hand or pass to take damage</em></p>
                </div>
            `;
        } else if (phase === 'damage') {
            return `
                <div class="attack-controls">
                    <button id="resolve-damage" onclick="uiController.handleResolveDamage()"
                            style="padding: 10px 20px; margin: 5px; background: #e74c3c; color: white; border: none; border-radius: 5px; cursor: pointer;">
                        Resolve Damage
                    </button>
                </div>
                <div class="damage-info">
                    <p>Damage Step: Resolving ${attack.finalDamage || attack.data.damage} damage</p>
                </div>
            `;
        }
        
        return '<div class="attack-controls">Processing...</div>';
    }

    /**
     * Handle pass enhance button
     */
    handlePassEnhance() {
        console.log('⏭️ Pass Enhance clicked');
        if (this.game.passEnhance) {
            this.game.passEnhance(this.game.gameState.activePlayer);
        }
        this.updateDisplay();
    }

    /**
     * Handle pass block button
     */
    handlePassBlock() {
        console.log('⏭️ Pass Block clicked');
        if (this.game.passBlock) {
            this.game.passBlock(this.game.gameState.activePlayer);
        }
        this.updateDisplay();
    }

    /**
     * Handle resolve damage button
     */
    handleResolveDamage() {
        console.log('💥 Resolve Damage clicked');
        if (this.game.resolveDamageStep) {
            this.game.resolveDamageStep();
        }
        this.updateDisplay();
    }

    /**
     * Handle character card click - show abilities
     */
    handleCharacterClick(characterId, playerIndex) {
        console.log(`👤 Character clicked: ${characterId}, Player: ${playerIndex + 1}`);
        
        // Verify it's the active player's character
        if (playerIndex !== this.game.gameState.activePlayer) {
            console.log('❌ Not your character - showing preview instead');
            this.showCardPreview(characterId);
            return;
        }
        
        const characterData = this.game.cardDatabase[characterId];
        if (!characterData) {
            console.error(`❌ Character data not found: ${characterId}`);
            return;
        }
        
        // Check if character has abilities
        if (!characterData.text || !characterData.text.trim()) {
            console.log('ℹ️ Character has no abilities');
            this.showCardPreview(characterId);
            return;
        }
        
        // Parse character abilities
        const abilities = this.parseCharacterAbilities(characterData);
        if (abilities.length === 0) {
            console.log('ℹ️ No usable abilities found');
            this.showCardPreview(characterId);
            return;
        }
        
        // Show character abilities dialog
        this.showCharacterAbilitiesDialog(characterData, abilities, playerIndex);
    }

    /**
     * Parse character abilities from card text
     */
    parseCharacterAbilities(characterData) {
        const abilities = [];
        const text = characterData.text;
        
        // Look for Form abilities [F]
        const formMatches = text.match(/\[F\][^:]*:[^.]*\./g);
        if (formMatches) {
            formMatches.forEach(match => {
                abilities.push({
                    type: 'form',
                    text: match,
                    cost: this.extractCost(match),
                    effect: this.extractEffect(match)
                });
            });
        }
        
        // Look for Response abilities [R]
        const responseMatches = text.match(/\[R\][^:]*:[^.]*\./g);
        if (responseMatches) {
            responseMatches.forEach(match => {
                abilities.push({
                    type: 'response',
                    text: match,
                    cost: this.extractCost(match),
                    effect: this.extractEffect(match)
                });
            });
        }
        
        // Look for static abilities (no brackets)
        const staticText = text.replace(/\[[^\]]+\][^.]*\./g, '').trim();
        if (staticText) {
            abilities.push({
                type: 'static',
                text: staticText,
                cost: null,
                effect: staticText
            });
        }
        
        return abilities;
    }

    /**
     * Extract cost from ability text
     */
    extractCost(abilityText) {
        const costMatch = abilityText.match(/\[[FR]\]\s*([^:]+):/);
        return costMatch ? costMatch[1].trim() : null;
    }

    /**
     * Extract effect from ability text
     */
    extractEffect(abilityText) {
        const effectMatch = abilityText.match(/:(.+)$/);
        return effectMatch ? effectMatch[1].trim() : abilityText;
    }

    /**
     * Show character abilities dialog
     */
    showCharacterAbilitiesDialog(characterData, abilities, playerIndex) {
        // Remove existing dialog
        const existingDialog = document.getElementById('character-abilities-dialog');
        if (existingDialog) {
            existingDialog.remove();
        }
        
        const dialog = document.createElement('div');
        dialog.id = 'character-abilities-dialog';
        dialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 2500;
        `;
        
        const activatableAbilities = abilities.filter(ability => ability.type !== 'static');
        
        dialog.innerHTML = `
            <div style="background: #2c3e50; color: white; padding: 30px; border-radius: 15px; border: 3px solid #9b59b6; max-width: 600px;">
                <h2>👤 ${characterData.name} Abilities</h2>
                
                <div style="margin: 20px 0;">
                    ${abilities.map((ability, index) => {
                        const isActivatable = ability.type !== 'static';
                        const buttonStyle = isActivatable ? 
                            'background: #9b59b6; cursor: pointer;' : 
                            'background: #7f8c8d; cursor: not-allowed;';
                        
                        return `
                            <div style="margin: 15px 0; padding: 15px; background: rgba(0,0,0,0.3); border-radius: 8px;">
                                <div style="font-weight: bold; margin-bottom: 8px;">
                                    ${ability.type.toUpperCase()} ${ability.cost ? `(${ability.cost})` : ''}
                                </div>
                                <div style="margin-bottom: 10px;">${ability.effect}</div>
                                ${isActivatable ? `
                                    <button onclick="uiController.activateCharacterAbility(${index}, '${characterData.id}', ${playerIndex})" 
                                            style="padding: 8px 16px; ${buttonStyle} color: white; border: none; border-radius: 5px; font-size: 14px;">
                                        Activate
                                    </button>
                                ` : `
                                    <div style="font-style: italic; color: #bdc3c7;">Static Ability (Always Active)</div>
                                `}
                            </div>
                        `;
                    }).join('')}
                </div>
                
                <div style="text-align: center; margin-top: 30px;">
                    <button onclick="document.getElementById('character-abilities-dialog').remove()" 
                            style="padding: 12px 24px; background: #95a5a6; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
                        Close
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(dialog);
        
        // Store abilities for activation
        this.currentCharacterAbilities = abilities;
    }

    /**
     * Activate character ability
     */
    activateCharacterAbility(abilityIndex, characterId, playerIndex) {
        const ability = this.currentCharacterAbilities[abilityIndex];
        console.log(`🌟 Activating character ability: ${ability.type} - ${ability.effect}`);
        
        // Close dialog
        document.getElementById('character-abilities-dialog').remove();
        
        // For now, show a simple alert - in full implementation, this would integrate with the ability system
        alert(`Character Ability Activated!\n\n${ability.type.toUpperCase()}: ${ability.effect}\n\nNote: Full ability integration coming soon!`);
        
        // TODO: Integrate with universal ability system
        // if (window.generalizedCardAbilitySystem) {
        //     window.generalizedCardAbilitySystem.executeAbility(characterData, ability, this.game, playerIndex);
        // }
    }

    /**
     * Show foundation committing UI
     */
    showFoundationCommittingUI(cardData, checkCardData, controlValue, requiredDifficulty, shortfall, context) {
        console.log(`🏗️ === FOUNDATION COMMITTING UI ===`);
        console.log(`Check: ${checkCardData.name} (${controlValue}) vs ${requiredDifficulty}`);
        console.log(`Need: ${shortfall} more control (each foundation = +1)`);
        
        const player = this.game.players[context.playerIndex];
        const availableFoundations = player.foundations.cards.filter(f => !f.committed);
        
        console.log(`Available foundations: ${availableFoundations.length}`);
        
        if (availableFoundations.length === 0) {
            // No foundations to commit - automatic failure
            console.log(`❌ No foundations available to commit - check fails!`);
            this.handleFailedCheck(context);
            return;
        }
        
        // Create foundation committing modal
        this.createFoundationCommittingModal(cardData, checkCardData, controlValue, requiredDifficulty, shortfall, availableFoundations, context);
    }

    /**
     * Create foundation committing modal
     */
    createFoundationCommittingModal(cardData, checkCardData, controlValue, requiredDifficulty, shortfall, availableFoundations, context) {
        // Remove any existing modal
        const existingModal = document.getElementById('foundation-commit-modal');
        if (existingModal) {
            existingModal.remove();
        }
        
        const modal = document.createElement('div');
        modal.id = 'foundation-commit-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 2000;
        `;
        
        const maxCommittable = Math.min(shortfall, availableFoundations.length);
        
        modal.innerHTML = `
            <div style="background: #2c3e50; color: white; padding: 30px; border-radius: 15px; border: 3px solid #e74c3c; max-width: 600px; text-align: center;">
                <h2>🏗️ FOUNDATION COMMITTING</h2>
                
                <div style="margin: 20px 0; padding: 15px; background: rgba(0,0,0,0.3); border-radius: 8px;">
                    <div><strong>Playing:</strong> ${cardData.name}</div>
                    <div><strong>Check Card:</strong> ${checkCardData.name} (${controlValue} control)</div>
                    <div><strong>Required:</strong> ${requiredDifficulty}</div>
                    <div style="color: #e74c3c;"><strong>Shortfall:</strong> ${shortfall}</div>
                </div>
                
                <div style="margin: 20px 0; padding: 15px; background: rgba(52, 152, 219, 0.2); border-radius: 8px;">
                    <div><strong>💡 UVS RULE:</strong></div>
                    <div>Each foundation committed adds <strong>+1</strong> to your control check</div>
                    <div>Need to commit <strong>${shortfall}</strong> foundation${shortfall > 1 ? 's' : ''} to pass</div>
                </div>
                
                <div style="margin: 20px 0;">
                    <div><strong>Available Foundations: ${availableFoundations.length}</strong></div>
                    <div id="foundation-selection" style="margin: 15px 0; max-height: 200px; overflow-y: auto;">
                        ${availableFoundations.map((foundation, index) => {
                            const foundationData = this.game.cardDatabase[foundation.id];
                            return `
                                <div style="display: flex; align-items: center; margin: 8px 0; padding: 8px; background: rgba(0,0,0,0.2); border-radius: 5px;">
                                    <input type="checkbox" id="foundation-${index}" value="${index}" 
                                           style="margin-right: 10px; transform: scale(1.2);">
                                    <label for="foundation-${index}" style="flex-grow: 1; text-align: left;">
                                        ${foundationData.name} (+1 control)
                                    </label>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
                
                <div style="margin: 20px 0;">
                    <div id="commit-status" style="margin: 10px 0; font-weight: bold;"></div>
                </div>
                
                <div style="margin-top: 25px;">
                    <button id="commit-foundations" onclick="uiController.commitSelectedFoundations()" 
                            style="padding: 12px 24px; margin: 5px; background: #27ae60; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
                        Commit Foundations
                    </button>
                    <button id="decline-commit" onclick="uiController.declineCommitting()" 
                            style="padding: 12px 24px; margin: 5px; background: #e74c3c; color: white; border: none; border-radius: 8px; cursor: pointer; font-size: 16px;">
                        Don't Commit (Fail)
                    </button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Store context for later use
        this.foundationCommitContext = {
            ...context,
            cardData,
            checkCardData,
            controlValue,
            requiredDifficulty,
            shortfall,
            availableFoundations
        };
        
        // Add checkbox change listeners
        this.setupFoundationCommitListeners(shortfall);
    }

    /**
     * Setup foundation commit listeners
     */
    setupFoundationCommitListeners(shortfall) {
        const checkboxes = document.querySelectorAll('#foundation-selection input[type="checkbox"]');
        const statusDiv = document.getElementById('commit-status');
        
        const updateStatus = () => {
            const selectedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
            const newTotal = this.foundationCommitContext.controlValue + selectedCount;
            const willPass = newTotal >= this.foundationCommitContext.requiredDifficulty;
            
            statusDiv.innerHTML = `
                <div>Selected: ${selectedCount} foundations (+${selectedCount} control)</div>
                <div>New Total: ${newTotal} vs ${this.foundationCommitContext.requiredDifficulty}</div>
                <div style="color: ${willPass ? '#27ae60' : '#e74c3c'};">
                    ${willPass ? '✅ CHECK WILL PASS!' : '❌ Still need ' + (this.foundationCommitContext.requiredDifficulty - newTotal) + ' more'}
                </div>
            `;
        };
        
        checkboxes.forEach(cb => {
            cb.addEventListener('change', updateStatus);
        });
        
        updateStatus(); // Initial status
    }

    /**
     * Commit selected foundations
     */
    commitSelectedFoundations() {
        const checkboxes = document.querySelectorAll('#foundation-selection input[type="checkbox"]:checked');
        const selectedIndices = Array.from(checkboxes).map(cb => parseInt(cb.value));
        
        if (selectedIndices.length === 0) {
            alert('Please select at least one foundation to commit!');
            return;
        }
        
        console.log(`🏗️ Committing ${selectedIndices.length} foundations for +${selectedIndices.length} control`);
        
        // Commit the selected foundations
        const context = this.foundationCommitContext;
        const player = this.game.players[context.playerIndex];
        
        selectedIndices.forEach(index => {
            const foundation = context.availableFoundations[index];
            foundation.committed = true;
            console.log(`🏗️ Committed foundation: ${this.game.cardDatabase[foundation.id].name}`);
        });
        
        // Recalculate check with committed foundations
        const newControlValue = context.controlValue + selectedIndices.length;
        const checkPasses = newControlValue >= context.requiredDifficulty;
        
        console.log(`🎲 Final Check: ${newControlValue} vs ${context.requiredDifficulty} = ${checkPasses ? 'PASS' : 'FAIL'}`);
        
        // Close modal
        document.getElementById('foundation-commit-modal').remove();
        
        if (checkPasses) {
            // Check passes with committed foundations
            this.handlePassedCheckWithCommit(context, selectedIndices.length, newControlValue);
        } else {
            // Still fails even with committed foundations
            this.handleFailedCheck(context);
        }
    }

    /**
     * Decline committing foundations
     */
    declineCommitting() {
        console.log(`❌ Player declined to commit foundations - check fails`);
        document.getElementById('foundation-commit-modal').remove();
        this.handleFailedCheck(this.foundationCommitContext);
    }

    /**
     * Handle passed check with committed foundations
     */
    handlePassedCheckWithCommit(context, commitCount, finalControl) {
        const player = this.game.players[context.playerIndex];
        const playedCard = player.hand.cards.splice(context.playedCard.index, 1)[0];
        player.cardPool.cards.push(playedCard);
        
        console.log(`✅ CHECK PASSED with ${commitCount} committed foundations!`);
        
        alert(`Check passed with committed foundations!\n${context.checkCardData.name} (${context.controlValue}) + ${commitCount} foundations = ${finalControl}\n${finalControl} ≥ ${context.requiredDifficulty}\n\n${context.cardData.name} played successfully!`);
        
        // Check if this is an attack card - start attack sequence
        const cardType = context.cardData.card_type || context.cardData.type;
        if (cardType === 'Attack') {
            console.log(`⚔️ ATTACK CARD PLAYED - Starting Attack Sequence!`);
            this.game.startAttackSequence(playedCard, context.playerIndex);
        }
        
        // Update UI
        this.updateDisplay();
    }

    /**
     * Handle failed check (with or without committing)
     */
    handleFailedCheck(context) {
        const player = this.game.players[context.playerIndex];
        const failedCard = player.hand.cards.splice(context.playedCard.index, 1)[0];
        player.discard.cards.push(failedCard);
        
        console.log(`❌ CHECK FAILED! ${context.cardData.name} discarded - FORCING END TURN`);
        alert(`Check failed!\n${context.cardData.name} goes to discard.\n\nFORCED END TURN!`);
        
        // Update UI
        this.updateDisplay();
        
        // FORCE END TURN after failed check
        setTimeout(() => {
            console.log('🔚 Auto-ending turn due to failed check...');
            this.game.endTurn();
            this.updateDisplay();
        }, 1000);
    }
}

// UI controller will be initialized by game_mode.js with the game engine
// window.uiController = new UVSUIController();