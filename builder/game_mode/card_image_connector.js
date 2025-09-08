// CARD IMAGE CONNECTOR
// Connects card images to card data by parsing filenames

window.CARD_IMAGE_CONNECTOR = {
    // Image mapping
    imageMap: {},
    cardToImageMap: {},
    
    // Statistics
    stats: {
        totalImages: 0,
        matchedCards: 0,
        unmatchedImages: 0,
        unmatchedCards: 0
    }
};

// === IMAGE FILENAME PARSING ===

function parseImageFilename(filename) {
    // Remove file extension
    const nameWithoutExt = filename.replace(/\.(jpg|jpeg|png|gif)$/i, '');
    
    // Split by underscore to get parts
    const parts = nameWithoutExt.split('_');
    
    if (parts.length < 3) {
        return null; // Invalid format
    }
    
    // Find the set code and number (last two parts)
    const lastPart = parts[parts.length - 1];
    const secondLastPart = parts[parts.length - 2];
    
    // Check if last part is a number and second last is a set code
    if (isSetCode(secondLastPart) && /^\d+$/.test(lastPart)) {
        const setCode = secondLastPart;
        const cardNumber = lastPart;
        const cardName = parts.slice(0, parts.length - 2).join('_');
        
        return {
            name: cardName,
            setCode: setCode,
            number: cardNumber,
            fullId: `${setCode}_${cardNumber}`,
            filename: filename
        };
    }
    
    // Alternative: check if second last is number and third last is set code
    if (parts.length >= 4) {
        const thirdLastPart = parts[parts.length - 3];
        if (isSetCode(thirdLastPart) && /^\d+$/.test(secondLastPart)) {
            const setCode = thirdLastPart;
            const cardNumber = secondLastPart;
            const cardName = parts.slice(0, parts.length - 3).join('_');
            
            return {
                name: cardName,
                setCode: setCode,
                number: cardNumber,
                fullId: `${setCode}_${cardNumber}`,
                filename: filename
            };
        }
    }
    
    return null;
}

function isSetCode(code) {
    // Common set code patterns
    const setPatterns = [
        /^[a-z]{2,4}\d{2}$/i,  // tmnt01, sf60x, aot03
        /^[a-z]{2,4}\d{1,2}[a-z]$/i,  // sf60x
        /^[a-z]{2,4}\d{3}$/i   // Longer numbers
    ];
    
    return setPatterns.some(pattern => pattern.test(code));
}

// === IMAGE LOADING AND MAPPING ===

async function loadImageManifest() {
    console.log('🖼️ Loading image manifest...');
    
    try {
        const response = await fetch('all_uvs_cards/all_cards_manifest.json');
        if (!response.ok) {
            throw new Error('Failed to load image manifest');
        }
        
        const manifest = await response.json();
        const imagePaths = manifest.download_paths || [];
        
        console.log(`📁 Found ${imagePaths.length} image paths`);
        
        // Parse each image path
        let parsedCount = 0;
        imagePaths.forEach(imagePath => {
            // Handle Windows paths with backslashes
            const pathParts = imagePath.split('\\');
            const filename = pathParts[pathParts.length - 1]; // Get filename from path
            const parsed = parseImageFilename(filename);
            
            if (parsed) {
                CARD_IMAGE_CONNECTOR.imageMap[parsed.fullId] = {
                    ...parsed,
                    fullPath: imagePath,
                    relativePath: `all_uvs_cards/${parsed.setCode}/${filename}`
                };
                parsedCount++;
            }
        });
        
        console.log(`📊 Parsed ${parsedCount} images out of ${imagePaths.length} total paths`);
        
        CARD_IMAGE_CONNECTOR.stats.totalImages = imagePaths.length;
        console.log(`✅ Loaded ${Object.keys(CARD_IMAGE_CONNECTOR.imageMap).length} parsed images`);
        
        return true;
    } catch (error) {
        console.error('❌ Failed to load image manifest:', error);
        return false;
    }
}

// === CARD DATA CONNECTION ===

function connectCardsToImages(cardDatabase) {
    console.log('🔗 Connecting cards to images...');
    
    let matched = 0;
    let unmatched = 0;
    
    cardDatabase.forEach(card => {
        const cardId = card.id;
        const imageData = CARD_IMAGE_CONNECTOR.imageMap[cardId];
        
        if (imageData) {
            // Add image data to card
            card.imagePath = imageData.relativePath;
            card.imageFilename = imageData.filename;
            card.hasImage = true;
            
            // Add to reverse mapping
            CARD_IMAGE_CONNECTOR.cardToImageMap[cardId] = imageData;
            
            matched++;
        } else {
            card.hasImage = false;
            unmatched++;
        }
    });
    
    CARD_IMAGE_CONNECTOR.stats.matchedCards = matched;
    CARD_IMAGE_CONNECTOR.stats.unmatchedCards = unmatched;
    
    console.log(`✅ Connected ${matched} cards to images`);
    console.log(`❌ ${unmatched} cards without images`);
    
    return {
        matched,
        unmatched,
        totalCards: cardDatabase.length
    };
}

// === IMAGE UTILITY FUNCTIONS ===

function getCardImage(cardId) {
    const imageData = CARD_IMAGE_CONNECTOR.imageMap[cardId];
    return imageData ? imageData.relativePath : null;
}

function getCardImagePath(cardId) {
    const imageData = CARD_IMAGE_CONNECTOR.imageMap[cardId];
    return imageData ? imageData.fullPath : null;
}

function hasCardImage(cardId) {
    return cardId in CARD_IMAGE_CONNECTOR.imageMap;
}

function getAllCardImages() {
    return Object.values(CARD_IMAGE_CONNECTOR.imageMap);
}

function getImagesBySet(setCode) {
    return Object.values(CARD_IMAGE_CONNECTOR.imageMap)
        .filter(img => img.setCode === setCode);
}

function getImagesByType(cardType) {
    // This would need to be enhanced with card type data
    return Object.values(CARD_IMAGE_CONNECTOR.imageMap);
}

// === STATISTICS AND ANALYSIS ===

function getImageConnectionStats() {
    const stats = CARD_IMAGE_CONNECTOR.stats;
    const totalImages = Object.keys(CARD_IMAGE_CONNECTOR.imageMap).length;
    const unmatchedImages = totalImages - stats.matchedCards;
    
    return {
        totalImages: stats.totalImages,
        parsedImages: totalImages,
        matchedCards: stats.matchedCards,
        unmatchedCards: stats.unmatchedCards,
        unmatchedImages: unmatchedImages,
        matchRate: stats.matchedCards > 0 ? 
            ((stats.matchedCards / (stats.matchedCards + stats.unmatchedCards)) * 100).toFixed(1) : '0.0'
    };
}

function findUnmatchedImages() {
    const matchedIds = new Set(Object.keys(CARD_IMAGE_CONNECTOR.cardToImageMap));
    const allImageIds = Object.keys(CARD_IMAGE_CONNECTOR.imageMap);
    
    return allImageIds.filter(id => !matchedIds.has(id));
}

function findCardsWithoutImages(cardDatabase) {
    return cardDatabase.filter(card => !card.hasImage);
}

// === ENHANCED CARD DISPLAY ===

function createCardElementWithImage(card) {
    const div = document.createElement('div');
    div.className = 'card-item';
    
    const imagePath = card.imagePath || getCardImage(card.id);
    const hasImage = !!imagePath;
    
    div.innerHTML = `
        <div class="card-image-container">
            ${hasImage ? 
                `<img src="${imagePath}" alt="${card.name}" class="card-image" onerror="this.style.display='none'">` : 
                `<div class="card-placeholder">No Image</div>`
            }
        </div>
        <div class="card-info">
            <div class="card-name">${card.name}</div>
            <div class="card-type">${card.type || 'Unknown'}</div>
            <div class="card-set">${card.set?.code || 'Unknown'}</div>
            <div class="card-id">${card.id}</div>
            ${hasImage ? '<div class="image-status">🖼️ Has Image</div>' : '<div class="image-status">❌ No Image</div>'}
        </div>
    `;
    
    return div;
}

// === INITIALIZATION ===

async function initializeCardImageConnector() {
    console.log('🎨 Initializing Card Image Connector...');
    
    try {
        // Load image manifest
        const manifestLoaded = await loadImageManifest();
        
        if (!manifestLoaded) {
            console.log('⚠️ Image manifest not available, continuing without images');
            return false;
        }
        
        console.log('✅ Card Image Connector initialized!');
        return true;
    } catch (error) {
        console.error('❌ Error initializing Card Image Connector:', error);
        console.log('⚠️ Continuing without image support');
        return false;
    }
}

// Make initialization completely optional and non-blocking
if (typeof window !== 'undefined') {
    window.addEventListener('load', () => {
        // Only initialize if explicitly requested
        // This prevents automatic loading that causes CORS errors
        console.log('🎨 Card Image Connector loaded (manual initialization required)');
    });
}

// === EXPORT FUNCTIONS ===

function exportImageMapping() {
    const mapping = {
        timestamp: new Date().toISOString(),
        stats: getImageConnectionStats(),
        imageMap: CARD_IMAGE_CONNECTOR.imageMap,
        unmatchedImages: findUnmatchedImages()
    };
    
    const blob = new Blob([JSON.stringify(mapping, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `card_image_mapping_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Auto-initialization is now handled above with error handling
