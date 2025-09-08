// UVS Deck Builder JavaScript - Enhanced with Search and Deck Building

// DOM elements
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const mainInterface = document.getElementById('main-interface');
const characterSection = document.getElementById('character-section');
const deckSection = document.getElementById('deck-section');
const characterGrid = document.getElementById('character-grid');
const availableCardsGrid = document.getElementById('available-cards-grid');
const deckGrid = document.getElementById('deck-grid');
const cardCount = document.getElementById('card-count');
const searchInput = document.getElementById('search-input');
const clearSearchBtn = document.getElementById('clear-search');
const typeFilter = document.getElementById('type-filter');
const setFilter = document.getElementById('set-filter');
const backToCharactersBtn = document.getElementById('back-to-characters');
const saveDeckBtn = document.getElementById('save-deck');
const clearDeckBtn = document.getElementById('clear-deck');
const selectedCharacterName = document.getElementById('selected-character-name');

// Pagination elements
const paginationControls = document.getElementById('pagination-controls');
const prevPageBtn = document.getElementById('prev-page');
const nextPageBtn = document.getElementById('next-page');
const pageInfo = document.getElementById('page-info');

// App state
let allCards = [];
let characterCards = [];
let currentCards = [];
let filteredCards = [];
let selectedCharacter = null;
let currentDeck = [];
let searchTerm = '';
let selectedType = '';
let selectedSet = '';

// Pagination state
let currentPage = 1;
let pageSize = 100;
let totalPages = 1;
let totalCards = 0;
let hasNextPage = false;
let hasPreviousPage = false;

// Search and filtering
async function performSearch() {
    // Get current values from filter dropdowns
    selectedType = typeFilter.value;
    selectedSet = setFilter.value;
    
    console.log('Performing search...', { searchTerm, selectedType, selectedSet });
    
    // If no search term, show current cards (paginated or compatible) with filters applied
    if (!searchTerm || searchTerm.trim() === '') {
        let cardsToShow = [];
        
        if (selectedCharacter) {
            // Show compatible cards
            cardsToShow = currentCards;
        } else {
            // Show character cards
            cardsToShow = characterCards;
        }
        
        // Apply filters even when there's no search term
        if (selectedType || selectedSet) {
            const typeLower = selectedType.toLowerCase();
            const setLower = selectedSet.toLowerCase();
            
            cardsToShow = cardsToShow.filter(card => {
                const typeMatch = !selectedType || (card.type && card.type.toLowerCase().includes(typeLower));
                const setMatch = !selectedSet || (card.set_name && card.set_name.toLowerCase().includes(setLower));
                return typeMatch && setMatch;
            });
            
            console.log(`Applied filters to ${cardsToShow.length} cards without search`);
        }
        
        if (selectedCharacter) {
            displayCards(availableCardsGrid, cardsToShow);
        } else {
            displayCards(characterGrid, cardsToShow);
        }
        
        filteredCards = cardsToShow;
        updateCardCount();
        return;
    }
    
    try {
        // Make API call to search
        const response = await fetch(`/api/search?q=${encodeURIComponent(searchTerm)}`);
        
        if (!response.ok) {
            throw new Error(`Search failed: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success && data.cards) {
            console.log(`✅ API Search completed - Found ${data.cards.length} matching cards`);
            
            let searchResults = data.cards;
            
            // Apply additional filters (type and set) to search results
            if (selectedType || selectedSet) {
                const typeLower = selectedType.toLowerCase();
                const setLower = selectedSet.toLowerCase();
                
                searchResults = data.cards.filter(card => {
                    const typeMatch = !selectedType || (card.type && card.type.toLowerCase().includes(typeLower));
                    const setMatch = !selectedSet || (card.set_name && card.set_name.toLowerCase().includes(setLower));
                    return typeMatch && setMatch;
                });
                
                console.log(`Filtered search results to ${searchResults.length} cards after applying type/set filters`);
            }
            
            if (selectedCharacter) {
                // In deck building mode - show search results as available cards
                displayCards(availableCardsGrid, searchResults);
            } else {
                // In character selection mode - filter to only character cards
                const characterResults = searchResults.filter(card => 
                    card.type && card.type.toLowerCase().includes('character')
                );
                displayCards(characterGrid, characterResults);
            }
            
            filteredCards = searchResults;
            updateCardCount();
        } else {
            console.error('Search API returned no results or error');
            displayNoResults();
        }
        
    } catch (error) {
        console.error('Search API error:', error);
        displayNoResults();
    }
}

function displayNoResults() {
    const container = selectedCharacter ? availableCardsGrid : characterGrid;
    container.innerHTML = `
        <div class="no-results">
            <i class="fas fa-search"></i>
            <h3>No cards found</h3>
            <p>Try adjusting your search or filters</p>
        </div>
    `;
}

// Display cards in a grid
function displayCards(container, cards) {
    console.log(`Displaying ${cards.length} cards in container:`, container.id);
    container.innerHTML = '';
    
    if (cards.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-search"></i>
                <h3>No cards found</h3>
                <p>Try adjusting your search or filters</p>
            </div>
        `;
        return;
    }
    
    cards.forEach(card => {
        const cardElement = createCardElement(card);
        container.appendChild(cardElement);
    });
}

// Create a card element
function createCardElement(card, isDeckCard = false) {
    const cardDiv = document.createElement('div');
    cardDiv.className = `card ${isDeckCard ? 'deck-card' : ''}`;
    cardDiv.dataset.cardId = card.id;
    
    // Use the database image_url (now populated with scraped image paths)
    const imageUrl = card.image_url ? `http://localhost:3000/${card.image_url}` : '/placeholder.jpg';
    
    // Add character class if it's a character card
    if (card.type && card.type.toLowerCase().includes('character')) {
        cardDiv.classList.add('character-card');
    }
    
    cardDiv.innerHTML = `
        <div class="card-image">
            <img src="${imageUrl}" 
                 alt="${card.name}" 
                 loading="lazy"
                 onerror="this.src='/placeholder.jpg'">
        </div>
        <div class="card-name">${card.name}</div>
        <div class="card-type">${card.type || 'Unknown'}</div>
        ${card.symbols ? `<div class="card-symbols">${card.symbols}</div>` : ''}
    `;
    
    // Add click event listener
    cardDiv.addEventListener('click', (e) => {
        // Prevent click if clicking on delete button
        if (e.target.closest('.deck-card::before')) {
            return;
        }
        handleCardClick(card, isDeckCard);
    });
    
    return cardDiv;
}

// Handle card click
function handleCardClick(card, isDeckCard = false) {
    console.log(`Card clicked: ${card.name} (ID: ${card.id})`);
    
    if (isDeckCard) {
        // Remove card from deck
        removeCardFromDeck(card);
    } else if (selectedCharacter) {
        // Add card to deck
        addCardToDeck(card);
    } else if (card.type && card.type.toLowerCase().includes('character')) {
        // Select character
        handleCharacterSelection(card);
    }
}

// Add card to deck
function addCardToDeck(card) {
    // Check if card is already in deck
    const existingCard = currentDeck.find(deckCard => deckCard.id === card.id);
    
    if (existingCard) {
        existingCard.count = (existingCard.count || 1) + 1;
    } else {
        currentDeck.push({ ...card, count: 1 });
    }
    
    updateDeckDisplay();
    updateDeckStats();
}

// Remove card from deck
function removeCardFromDeck(card) {
    const existingCard = currentDeck.find(deckCard => deckCard.id === card.id);
    
    if (existingCard) {
        if (existingCard.count > 1) {
            existingCard.count--;
        } else {
            currentDeck = currentDeck.filter(deckCard => deckCard.id !== card.id);
        }
    }
    
    updateDeckDisplay();
    updateDeckStats();
}

// Update deck display
function updateDeckDisplay() {
    deckGrid.innerHTML = '';
    
    if (currentDeck.length === 0) {
        deckGrid.innerHTML = `
            <div class="empty-deck">
                <i class="fas fa-layer-group"></i>
                <h3>Empty Deck</h3>
                <p>Click on cards to add them to your deck</p>
            </div>
        `;
        return;
    }
    
    currentDeck.forEach(deckCard => {
        const cardElement = createCardElement(deckCard, true);
        
        // Add count indicator
        if (deckCard.count > 1) {
            const countBadge = document.createElement('div');
            countBadge.className = 'card-count-badge';
            countBadge.textContent = deckCard.count;
            cardElement.appendChild(countBadge);
        }
        
        deckGrid.appendChild(cardElement);
    });
}

// Update deck statistics
function updateDeckStats() {
    const totalCards = currentDeck.reduce((sum, card) => sum + (card.count || 1), 0);
    const characters = currentDeck.filter(card => 
        card.type && card.type.toLowerCase().includes('character')
    ).reduce((sum, card) => sum + (card.count || 1), 0);
    const actions = currentDeck.filter(card => 
        card.type && card.type.toLowerCase().includes('action')
    ).reduce((sum, card) => sum + (card.count || 1), 0);
    const foundations = currentDeck.filter(card => 
        card.type && card.type.toLowerCase().includes('foundation')
    ).reduce((sum, card) => sum + (card.count || 1), 0);
    
    document.getElementById('deck-total-cards').textContent = totalCards;
    document.getElementById('deck-characters').textContent = characters;
    document.getElementById('deck-actions').textContent = actions;
    document.getElementById('deck-foundations').textContent = foundations;
}

// Clear deck
function clearDeck() {
    currentDeck = [];
    updateDeckDisplay();
    updateDeckStats();
}

// Save deck
function saveDeck() {
    if (currentDeck.length === 0) {
        alert('Your deck is empty! Add some cards first.');
        return;
    }
    
    const deckData = {
        character: selectedCharacter,
        cards: currentDeck,
        timestamp: new Date().toISOString(),
        totalCards: currentDeck.reduce((sum, card) => sum + (card.count || 1), 0)
    };
    
    // Save to localStorage
    localStorage.setItem('uvs_deck_' + Date.now(), JSON.stringify(deckData));
    
    // Export to game mode
    exportDeckToGameMode(deckData);
    
    alert(`Deck saved! Total cards: ${deckData.totalCards}`);
}

// Export deck to game mode
async function exportDeckToGameMode(deckData) {
    try {
        // Prepare deck cards for export (flatten the count structure)
        const exportCards = [];
        deckData.cards.forEach(card => {
            for (let i = 0; i < (card.count || 1); i++) {
                exportCards.push({
                    id: card.id,
                    name: card.name,
                    type: card.type,
                    text: card.text,
                    image_url: card.image_url,
                    set_name: card.set_name,
                    card_number: card.card_number,
                    symbols: card.symbols,
                    vitality: card.vitality,
                    hand_size: card.hand_size,
                    damage: card.damage,
                    speed: card.speed,
                    attack_zone: card.attack_zone,
                    block_modifier: card.block_modifier,
                    block_zone: card.block_zone,
                    difficulty: card.difficulty,
                    control: card.control,
                    enhances: card.enhances,
                    responses: card.responses,
                    static_abilities: card.static_abilities
                });
            }
        });
        
        const exportData = {
            deckName: `${deckData.character.name}_Deck_${new Date().toISOString().split('T')[0]}`,
            characterCard: {
                id: deckData.character.id,
                name: deckData.character.name,
                type: deckData.character.type,
                text: deckData.character.text,
                image_url: deckData.character.image_url,
                set_name: deckData.character.set_name,
                card_number: deckData.character.card_number,
                symbols: deckData.character.symbols,
                vitality: deckData.character.vitality,
                hand_size: deckData.character.hand_size,
                damage: deckData.character.damage,
                speed: deckData.character.speed,
                attack_zone: deckData.character.attack_zone,
                block_modifier: deckData.character.block_modifier,
                block_zone: deckData.character.block_zone,
                difficulty: deckData.character.difficulty,
                control: deckData.character.control,
                enhances: deckData.character.enhances,
                responses: deckData.character.responses,
                static_abilities: deckData.character.static_abilities
            },
            deckCards: exportCards
        };
        
        console.log('Exporting deck to game mode:', exportData);
        
        const response = await fetch('http://localhost:3000/api/export-deck', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(exportData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const result = await response.json();
        
        if (result.success) {
            console.log('✅ Deck exported to game mode successfully!');
            console.log('📊 Export stats:', result.stats);
            
            // Show success message with option to open game mode
            const openGameMode = confirm(
                `Deck exported successfully!\n\n` +
                `Character: ${result.stats.character}\n` +
                `Foundations: ${result.stats.foundations}\n` +
                `Attacks: ${result.stats.attacks}\n` +
                `Actions: ${result.stats.actions}\n` +
                `Assets: ${result.stats.assets}\n\n` +
                `Would you like to open the game mode to play with this deck?`
            );
            
            if (openGameMode) {
                // Open the modern, beautiful launcher in the builder root directory
                window.open('/game_mode_launcher.html', '_blank');
            }
        } else {
            throw new Error(result.message || 'Export failed');
        }
        
    } catch (error) {
        console.error('❌ Error exporting deck to game mode:', error);
        alert(`Failed to export deck to game mode: ${error.message}`);
    }
}

// Function to get character cards (cards with type "Character")
function getCharacterCards(cards) {
    return cards.filter(card => 
        card.type && card.type.toLowerCase().includes('character')
    );
}

// Function to fetch compatible cards based on symbols
async function fetchCompatibleCards(symbols) {
    try {
        const symbolsParam = symbols.join(',');
        const response = await fetch(`http://localhost:3000/api/compatible?symbols=${symbolsParam}`);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.success && data.cards) {
            // Filter compatible cards to only include those with valid local image URLs
            const allCompatibleCards = data.cards;
            const filteredCompatibleCards = allCompatibleCards.filter(card => 
                card.image_url && (card.image_url.startsWith('/scraped_images/') || card.image_url.startsWith('final_images/'))
            );
            
            console.log(`Found ${allCompatibleCards.length} compatible cards for symbols: ${symbols.join(', ')}`);
            console.log(`Filtered to ${filteredCompatibleCards.length} compatible cards with valid local images`);
            return filteredCompatibleCards;
        } else {
            throw new Error('Invalid response format from API');
        }
    } catch (error) {
        console.error('Error fetching compatible cards:', error);
        throw error;
    }
}

// Function to handle character selection
async function handleCharacterSelection(character) {
    console.log(`Character selected: ${character.name}`);
    selectedCharacter = character;
    selectedCharacterName.textContent = character.name;
    
    // Show loading state
    showLoadingState();
    
    try {
        // Get character's symbols
        const symbols = character.symbols ? character.symbols.split(',').map(s => s.trim()) : [];
        
        if (symbols.length === 0) {
            console.log('No symbols found for character, showing all cards');
            currentCards = allCards;
        } else {
            console.log(`Fetching compatible cards for symbols: ${symbols.join(', ')}`);
            currentCards = await fetchCompatibleCards(symbols);
        }
        
        // Initialize filtered cards
        filteredCards = [...currentCards];
        
        // Switch to deck building interface
        characterSection.style.display = 'none';
        deckSection.style.display = 'block';
        
        // Display available cards
        displayCards(availableCardsGrid, filteredCards);
        
        // Update card count
        updateCardCount();
        
        // Populate set filter
        populateSetFilter();
        
        // Populate type filter
        populateTypeFilter();
        
        // Show main interface (this clears the loading state)
        showMainInterface();
        
    } catch (error) {
        console.error('Error handling character selection:', error);
        showErrorState();
    }
}

// Populate set filter dropdown
function populateSetFilter() {
    // Use allCards for character selection mode, currentCards for deck building mode
    const cardsToUse = selectedCharacter ? currentCards : allCards;
    const sets = [...new Set(cardsToUse.map(card => card.set_name).filter(Boolean))].sort();
    
    console.log(`Populating set filter with ${sets.length} sets:`, sets);
    
    setFilter.innerHTML = '<option value="">All Sets</option>';
    sets.forEach(set => {
        const option = document.createElement('option');
        option.value = set;
        option.textContent = set;
        setFilter.appendChild(option);
    });
    
    console.log(`Set filter populated with ${sets.length} options`);
}

// Update card count display
function updateCardCount() {
    const totalCards = filteredCards.length;
    const totalAvailable = selectedCharacter ? currentCards.length : characterCards.length;
    
    if (selectedCharacter) {
        cardCount.textContent = `${totalCards} of ${totalAvailable.toLocaleString()} Available Cards`;
    } else {
        cardCount.textContent = `${totalCards} of ${totalAvailable.toLocaleString()} Characters`;
    }
}

// Fetch cards from the API with pagination
async function fetchCardsFromAPI(page = 1) {
    console.log(`Fetching cards from API (page ${page}, ${pageSize} per page)...`);
    
    const response = await fetch(`http://localhost:3000/api/cards?page=${page}&pageSize=${pageSize}`);
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success && data.cards) {
        // Update pagination state
        currentPage = data.page;
        totalPages = data.totalPages;
        totalCards = data.totalCards;
        hasNextPage = data.hasNextPage;
        hasPreviousPage = data.hasPreviousPage;
        
        // Filter cards to only include those with valid local image URLs
        const fetchedCards = data.cards;
        const filteredCards = fetchedCards.filter(card => 
            card.image_url && (card.image_url.startsWith('/scraped_images/') || card.image_url.startsWith('final_images/'))
        );
        
        console.log(`Successfully fetched page ${currentPage}/${totalPages}`);
        console.log(`Raw cards on this page: ${fetchedCards.length}`);
        console.log(`Cards with valid images: ${filteredCards.length}`);
        console.log(`Total cards in database: ${totalCards}`);
        
        // Update pagination UI
        updatePaginationControls();
        
        return filteredCards;
        
    } else {
        throw new Error('Invalid response format from API');
    }
}

// Update pagination controls
function updatePaginationControls() {
    // Show pagination controls
    paginationControls.style.display = 'flex';
    
    // Update page info
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
    
    // Update button states
    prevPageBtn.disabled = !hasPreviousPage;
    nextPageBtn.disabled = !hasNextPage;
    
    console.log(`Pagination updated: Page ${currentPage}/${totalPages}, Prev: ${hasPreviousPage}, Next: ${hasNextPage}`);
}

// Navigate to specific page
async function navigateToPage(page) {
    try {
        // Show loading state
        showLoadingState();
        
        // Fetch the new page
        const pageCards = await fetchCardsFromAPI(page);
        
        if (selectedCharacter) {
            // In deck building mode - this shouldn't happen normally
            // but we'll handle it gracefully
            currentCards = pageCards;
            filteredCards = [...currentCards];
            displayCards(availableCardsGrid, filteredCards);
        } else {
            // In character selection mode
            allCards = pageCards;
            characterCards = getCharacterCards(allCards);
            filteredCards = [...characterCards];
            displayCards(characterGrid, filteredCards);
        }
        
        // Update card count
        updateCardCount();
        
        // Show main interface
        showMainInterface();
        
    } catch (error) {
        console.error('Error navigating to page:', error);
        showErrorState();
    }
}

// Initialize the app
async function init() {
    try {
        // Show loading state
        showLoadingState();
        
        // Fetch first page of cards from API
        const pageCards = await fetchCardsFromAPI(1);
        
        // Set initial data
        allCards = pageCards;
        
        // Get character cards
        characterCards = getCharacterCards(allCards);
        console.log(`Found ${characterCards.length} character cards on page 1`);
        
        // Initialize filtered cards for character selection
        filteredCards = [...characterCards];
        
        // Display character selection
        displayCards(characterGrid, filteredCards);
        
        // Populate set filter with available sets from current page
        populateSetFilter();
        
        // Populate type filter with available card types from current page
        populateTypeFilter();
        
        // Show main interface
        showMainInterface();
        
        // Update card count
        updateCardCount();
        
        // Set up event listeners
        setupEventListeners();
        
    } catch (error) {
        console.error('Error initializing deck builder:', error);
        showErrorState();
    }
}

// Populate type filter dropdown
function populateTypeFilter() {
    // Use allCards for character selection mode, currentCards for deck building mode
    const cardsToUse = selectedCharacter ? currentCards : allCards;
    const types = [...new Set(cardsToUse.map(card => card.type).filter(Boolean))].sort();
    
    console.log(`Populating type filter with ${types.length} types:`, types);
    
    typeFilter.innerHTML = '<option value="">All Types</option>';
    types.forEach(type => {
        const option = document.createElement('option');
        option.value = type;
        option.textContent = type;
        typeFilter.appendChild(option);
    });
    
    console.log(`Type filter populated with ${types.length} options`);
}

// Set up event listeners
function setupEventListeners() {
    // Search functionality
    searchInput.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        clearSearchBtn.style.display = searchTerm ? 'flex' : 'none';
        console.log('Search input changed:', searchTerm);
        performSearch();
    });
    
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        searchTerm = '';
        clearSearchBtn.style.display = 'none';
        console.log('Search cleared');
        performSearch();
    });
    
    // Filter functionality
    typeFilter.addEventListener('change', (e) => {
        selectedType = e.target.value;
        console.log('Type filter changed:', selectedType);
        performSearch();
    });
    
    setFilter.addEventListener('change', (e) => {
        selectedSet = e.target.value;
        console.log('Set filter changed:', selectedSet);
        performSearch();
    });
    
    // Deck controls
    backToCharactersBtn.addEventListener('click', () => {
        selectedCharacter = null;
        currentDeck = [];
        characterSection.style.display = 'block';
        deckSection.style.display = 'none';
        // Reset search and filters
        searchTerm = '';
        selectedType = '';
        selectedSet = '';
        searchInput.value = '';
        typeFilter.value = '';
        setFilter.value = '';
        clearSearchBtn.style.display = 'none';
        // Show all character cards
        filteredCards = [...characterCards];
        displayCards(characterGrid, filteredCards);
        updateCardCount();
    });
    
    saveDeckBtn.addEventListener('click', saveDeck);
    clearDeckBtn.addEventListener('click', clearDeck);
    
    // Pagination controls
    prevPageBtn.addEventListener('click', () => {
        if (hasPreviousPage) {
            console.log('Previous page clicked');
            navigateToPage(currentPage - 1);
        }
    });
    
    nextPageBtn.addEventListener('click', () => {
        if (hasNextPage) {
            console.log('Next page clicked');
            navigateToPage(currentPage + 1);
        }
    });
}

// Show loading state
function showLoadingState() {
    loadingState.style.display = 'block';
    errorState.style.display = 'none';
    mainInterface.style.display = 'none';
}

// Show error state
function showErrorState() {
    loadingState.style.display = 'none';
    errorState.style.display = 'block';
    mainInterface.style.display = 'none';
}

// Show main interface
function showMainInterface() {
    loadingState.style.display = 'none';
    errorState.style.display = 'none';
    mainInterface.style.display = 'block';
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    init();
});

// Export for future use
window.DeckBuilder = {
    fetchCardsFromAPI,
    handleCardClick,
    handleCharacterSelection,
    addCardToDeck,
    removeCardFromDeck,
    clearDeck,
    saveDeck
};
