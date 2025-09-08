// UVS Arena JavaScript - Updated to use real API data

// App state
let currentView = 'collection';
let allCards = [];
let filteredCards = [];

// DOM elements
const navButtons = document.querySelectorAll('.nav-btn');
const views = document.querySelectorAll('.view');
const cardsContainer = document.getElementById('cards-container');
const cardSearch = document.getElementById('card-search');
const searchBtn = document.querySelector('.search-btn');
const typeFilter = document.getElementById('type-filter');
const rarityFilter = document.getElementById('rarity-filter');

// Initialize the app
async function init() {
    setupNavigation();
    setupSearch();
    setupFilters();
    
    // Show loading state
    showLoadingState();
    
    // Fetch cards from API
    try {
        await fetchCardsFromAPI();
        displayCards(allCards);
    } catch (error) {
        console.error('Error fetching cards:', error);
        showErrorState();
    }
}

// Fetch cards from the API
async function fetchCardsFromAPI() {
    console.log('Fetching cards from API...');
    
    const response = await fetch('http://localhost:3000/api/cards');
    
    if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (data.success && data.cards) {
        allCards = data.cards;
        filteredCards = [...allCards];
        console.log(`Successfully fetched ${allCards.length} cards from API`);
    } else {
        throw new Error('Invalid response format from API');
    }
}

// Show loading state
function showLoadingState() {
    cardsContainer.innerHTML = `
        <div class="loading-state">
            <div class="loading-spinner"></div>
            <h3>Loading cards...</h3>
            <p>Fetching data from UVS Cards API</p>
        </div>
    `;
}

// Show error state
function showErrorState() {
    cardsContainer.innerHTML = `
        <div class="error-state">
            <h3>Error loading cards</h3>
            <p>Unable to fetch card data from the API. Please check if the server is running.</p>
            <button onclick="location.reload()" class="retry-btn">Retry</button>
        </div>
    `;
}

// Navigation setup
function setupNavigation() {
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const view = btn.dataset.view;
            switchView(view);
        });
    });
}

function switchView(view) {
    // Update navigation buttons
    navButtons.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.view === view) {
            btn.classList.add('active');
        }
    });

    // Update views
    views.forEach(v => {
        v.classList.remove('active');
        if (v.id === `${view}-view`) {
            v.classList.add('active');
        }
    });

    currentView = view;
}

// Search functionality
function setupSearch() {
    searchBtn.addEventListener('click', performSearch);
    cardSearch.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            performSearch();
        }
    });
}

function performSearch() {
    const searchTerm = cardSearch.value.toLowerCase();
    filterCards();
}

// Filter functionality
function setupFilters() {
    typeFilter.addEventListener('change', filterCards);
    rarityFilter.addEventListener('change', filterCards);
}

function filterCards() {
    const searchTerm = cardSearch.value.toLowerCase();
    const typeFilterValue = typeFilter.value;
    const rarityFilterValue = rarityFilter.value;

    filteredCards = allCards.filter(card => {
        const matchesSearch = card.name.toLowerCase().includes(searchTerm) ||
                            (card.text && card.text.toLowerCase().includes(searchTerm));
        const matchesType = !typeFilterValue || card.type === typeFilterValue;
        const matchesRarity = !rarityFilterValue || card.rarity === rarityFilterValue;

        return matchesSearch && matchesType && matchesRarity;
    });

    displayCards(filteredCards);
}

// Display cards
function displayCards(cards) {
    if (cards.length === 0) {
        cardsContainer.innerHTML = `
            <div class="empty-state">
                <h3>No cards found</h3>
                <p>Try adjusting your search or filters</p>
            </div>
        `;
        return;
    }

    cardsContainer.innerHTML = cards.map(card => createCardHTML(card)).join('');
    
    // Add card click listeners after cards are displayed
    setTimeout(addCardListeners, 100);
}

function createCardHTML(card) {
    return `
        <div class="card" data-card-id="${card.id}">
            <div class="card-image">
                <img src="${card.image_url}" alt="${card.name}" loading="lazy" 
                     onerror="this.src='https://via.placeholder.com/300x400/cccccc/666666?text=Image+Not+Found'">
            </div>
            
            <div class="card-header">
                <div>
                    <div class="card-name">${card.name}</div>
                </div>
                <div class="card-type">${card.type || 'Unknown'}</div>
            </div>
            
            ${card.text ? `<div class="card-text">${card.text}</div>` : ''}
        </div>
    `;
}

// Card click handler
function handleCardClick(cardId) {
    console.log(`Card clicked: ${cardId}`);
    // TODO: Add card detail view or deck building functionality
}

// Add card click listeners
function addCardListeners() {
    const cards = document.querySelectorAll('.card');
    cards.forEach(card => {
        card.addEventListener('click', () => {
            const cardId = card.dataset.cardId;
            handleCardClick(cardId);
        });
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    init();
});

// Export for future use
window.UVSArena = {
    switchView,
    filterCards,
    displayCards,
    fetchCardsFromAPI
}; 