const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🔍 Debugging 4pointpromo Matching');
console.log('=' .repeat(50));

// Same functions from the final script
function normalizeText(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') // Remove all special characters and spaces
        .trim();
}

function normalizeCardNumber(cardNumber) {
    if (!cardNumber) return '';
    const parsed = parseInt(cardNumber);
    return isNaN(parsed) ? cardNumber : parsed.toString();
}

const setCodeMap = {
    '4pointpromo': '4 Points Promos',
    // ... other mappings
};

async function debug4pointpromo() {
    const db = new sqlite3.Database('cards.db');
    
    // Test case: 4pointpromo_001.jpg
    const testFilename = '4pointpromo_001.jpg';
    const testSetCode = '4pointpromo';
    const testCardNumber = '001';
    
    console.log(`🎯 Testing: ${testFilename}`);
    console.log(`  Set code: ${testSetCode}`);
    console.log(`  Card number: ${testCardNumber}`);
    
    // Step 1: Check if the file exists
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    const imageFiles = fs.readdirSync(scrapedImagesPath);
    const fileExists = imageFiles.includes(testFilename);
    console.log(`\n📁 File exists: ${fileExists ? '✅ YES' : '❌ NO'}`);
    
    // Step 2: Check translation
    const translatedSetName = setCodeMap[testSetCode];
    console.log(`\n🔄 Translation:`);
    console.log(`  Set code: "${testSetCode}"`);
    console.log(`  Translated to: "${translatedSetName}"`);
    
    // Step 3: Check normalization
    const normalizedSetCode = normalizeText(testSetCode);
    const normalizedCardNumber = normalizeCardNumber(testCardNumber);
    const normalizedTranslatedSet = normalizeText(translatedSetName);
    
    console.log(`\n🔄 Normalization:`);
    console.log(`  Set code normalized: "${normalizedSetCode}"`);
    console.log(`  Card number normalized: "${normalizedCardNumber}"`);
    console.log(`  Translated set normalized: "${normalizedTranslatedSet}"`);
    
    // Step 4: Check database for matching cards
    console.log(`\n🔍 Database lookup:`);
    
    // Look for cards with card number "1" in "4 Points Promos" set
    const matchingCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE set_name = '4 Points Promos' AND card_number = '1'
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`Found ${matchingCards.length} cards with card number "1" in "4 Points Promos" set:`);
    
    matchingCards.forEach((card, index) => {
        console.log(`  ${index + 1}. "${card.name}" - Card #${card.card_number}`);
        console.log(`     Current image URL: ${card.image_url || 'NULL'}`);
        
        // Show what keys would be generated
        const normalizedDbSet = normalizeText(card.set_name);
        const normalizedDbCardNumber = normalizeCardNumber(card.card_number);
        
        console.log(`     Database normalized set: "${normalizedDbSet}"`);
        console.log(`     Database normalized card number: "${normalizedDbCardNumber}"`);
        
        const dbKey = `${normalizedDbSet}_${normalizedDbCardNumber}`;
        const fileKey = `${normalizedTranslatedSet}_${normalizedCardNumber}`;
        
        console.log(`     Database key: "${dbKey}"`);
        console.log(`     File key: "${fileKey}"`);
        console.log(`     Keys match: ${dbKey === fileKey ? '✅ YES' : '❌ NO'}`);
    });
    
    // Step 5: Check if there are any cards without scraped_images URLs
    const unmatchedCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE set_name = '4 Points Promos' 
            AND (image_url IS NULL OR image_url NOT LIKE '/scraped_images/%')
            ORDER BY card_number
            LIMIT 10
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`\n📋 Unmatched cards in "4 Points Promos" set:`);
    unmatchedCards.forEach(card => {
        console.log(`  "${card.name}" - Card #${card.card_number} - ${card.image_url || 'NULL'}`);
    });
    
    db.close();
}

debug4pointpromo().catch(error => {
    console.error('❌ Debug failed:', error);
    process.exit(1);
});
