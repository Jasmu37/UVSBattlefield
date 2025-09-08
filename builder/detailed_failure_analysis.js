const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🔍 Detailed Failure Analysis - Single Case Study');
console.log('=' .repeat(60));

// Same normalization function from the definitive script
function normalizeText(text) {
    if (!text) return '';
    return text
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') // Remove all special characters and spaces
        .trim();
}

async function detailedFailureAnalysis() {
    const db = new sqlite3.Database('cards.db');
    
    // Read the definitive update results
    const resultsData = JSON.parse(fs.readFileSync('definitive_update_results.json', 'utf8'));
    
    console.log('📋 Analysis of Definitive Update Results:');
    console.log(`  Total image files: ${resultsData.summary.totalImageFiles}`);
    console.log(`  Newly matched: ${resultsData.summary.newlyMatched}`);
    console.log(`  Still unmatched: ${resultsData.summary.totalImageFiles - resultsData.summary.newlyMatched}`);
    
    // Pick a specific unmatched file for analysis
    const unmatchedFiles = resultsData.results.unmatched;
    console.log(`\n📁 Found ${unmatchedFiles.length} unmatched files`);
    
    // Find a file that has parsed data (not just "Could not parse")
    const fileWithParsedData = unmatchedFiles.find(file => file.parsed);
    
    if (!fileWithParsedData) {
        console.log('❌ No files with parsed data found for analysis');
        db.close();
        return;
    }
    
    const targetFile = fileWithParsedData;
    console.log(`\n🎯 Analyzing specific failure case:`);
    console.log(`  Filename: ${targetFile.filename}`);
    console.log(`  Reason: ${targetFile.reason}`);
    console.log(`  Parsed data:`, targetFile.parsed);
    
    // Step 1: Show the original filename and parsed data
    console.log('\n📄 Step 1: Original Filename Analysis');
    console.log('=' .repeat(40));
    console.log(`Original filename: "${targetFile.filename}"`);
    console.log(`Parsed set code: "${targetFile.parsed.setCode}"`);
    console.log(`Parsed card number: "${targetFile.parsed.cardNumber}"`);
    console.log(`Parsed card name: "${targetFile.parsed.cardName || 'N/A'}"`);
    
    // Step 2: Show normalized versions of the filename data
    console.log('\n🔄 Step 2: Normalized Filename Data');
    console.log('=' .repeat(40));
    const normalizedSetCode = normalizeText(targetFile.parsed.setCode);
    const normalizedCardNumber = normalizeText(targetFile.parsed.cardNumber);
    const normalizedCardName = targetFile.parsed.cardName ? normalizeText(targetFile.parsed.cardName) : null;
    
    console.log(`Normalized set code: "${normalizedSetCode}"`);
    console.log(`Normalized card number: "${normalizedCardNumber}"`);
    console.log(`Normalized card name: "${normalizedCardName || 'N/A'}"`);
    
    // Step 3: Find potential matching cards in the database
    console.log('\n🔍 Step 3: Searching for Potential Database Matches');
    console.log('=' .repeat(40));
    
    // Search for cards with matching card number
    const potentialMatches = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE card_number = ? 
            ORDER BY set_name, name
        `, [targetFile.parsed.cardNumber], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`Found ${potentialMatches.length} cards with card number "${targetFile.parsed.cardNumber}":`);
    
    potentialMatches.forEach((card, index) => {
        console.log(`\n  ${index + 1}. Card Details:`);
        console.log(`     Name: "${card.name}"`);
        console.log(`     Set: "${card.set_name}"`);
        console.log(`     Card Number: "${card.card_number}"`);
        console.log(`     Type: "${card.type}"`);
        console.log(`     Current Image URL: "${card.image_url || 'NULL'}"`);
        
        // Show normalized versions of the database data
        const normalizedDbSet = normalizeText(card.set_name);
        const normalizedDbName = normalizeText(card.name);
        const normalizedDbCardNumber = normalizeText(card.card_number);
        
        console.log(`     Normalized set: "${normalizedDbSet}"`);
        console.log(`     Normalized name: "${normalizedDbName}"`);
        console.log(`     Normalized card number: "${normalizedDbCardNumber}"`);
        
        // Show what keys would be generated for this card
        const keys = [
            `${normalizedDbSet}_${normalizedDbCardNumber}`,
            `${normalizedDbName}_${normalizedDbSet}_${normalizedDbCardNumber}`,
            `${normalizedDbSet}_${normalizedDbName}_${normalizedDbCardNumber}`
        ];
        
        console.log(`     Generated keys:`);
        keys.forEach(key => console.log(`       - "${key}"`));
    });
    
    // Step 4: Show what keys we're looking for
    console.log('\n🔑 Step 4: Keys We\'re Looking For');
    console.log('=' .repeat(40));
    
    const keysWeWant = [
        `${normalizedSetCode}_${normalizedCardNumber}`,
        `${normalizedCardName}_${normalizedSetCode}_${normalizedCardNumber}`,
        `${normalizedSetCode}_${normalizedCardName}_${normalizedCardNumber}`
    ].filter(key => key && !key.includes('N/A'));
    
    console.log('Keys we\'re searching for:');
    keysWeWant.forEach(key => console.log(`  - "${key}"`));
    
    // Step 5: Check if any of these keys exist in our potential matches
    console.log('\n❌ Step 5: Why the Match Failed');
    console.log('=' .repeat(40));
    
    let foundMatch = false;
    for (const card of potentialMatches) {
        const normalizedDbSet = normalizeText(card.set_name);
        const normalizedDbName = normalizeText(card.name);
        const normalizedDbCardNumber = normalizeText(card.card_number);
        
        const cardKeys = [
            `${normalizedDbSet}_${normalizedDbCardNumber}`,
            `${normalizedDbName}_${normalizedDbSet}_${normalizedDbCardNumber}`,
            `${normalizedDbSet}_${normalizedDbName}_${normalizedDbCardNumber}`
        ];
        
        for (const wantedKey of keysWeWant) {
            if (cardKeys.includes(wantedKey)) {
                console.log(`✅ MATCH FOUND!`);
                console.log(`   Wanted key: "${wantedKey}"`);
                console.log(`   Matches card: "${card.name}" (${card.set_name})`);
                foundMatch = true;
                break;
            }
        }
        
        if (foundMatch) break;
    }
    
    if (!foundMatch) {
        console.log('❌ NO MATCH FOUND');
        console.log('The issue is likely:');
        console.log('1. Set name translation missing');
        console.log('2. Card name parsing incorrect');
        console.log('3. Normalization function not handling edge cases');
        
        // Show the closest matches
        console.log('\n🔍 Closest potential matches:');
        for (const card of potentialMatches.slice(0, 3)) {
            const normalizedDbSet = normalizeText(card.set_name);
            console.log(`  Set "${card.set_name}" -> normalized: "${normalizedDbSet}"`);
            console.log(`  vs filename set "${targetFile.parsed.setCode}" -> normalized: "${normalizedSetCode}"`);
        }
    }
    
    db.close();
}

detailedFailureAnalysis().catch(error => {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
});
