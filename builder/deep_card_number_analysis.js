const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🔍 Deep Card Number Analysis');
console.log('=' .repeat(60));

async function deepCardNumberAnalysis() {
    const db = new sqlite3.Database('cards.db');
    
    // Let's analyze the specific case: 4pointpromo_001.jpg
    const targetFilename = '4pointpromo_001.jpg';
    const targetSetCode = '4pointpromo';
    const targetCardNumber = '001';
    
    console.log(`🎯 Analyzing: ${targetFilename}`);
    console.log(`  Set code: ${targetSetCode}`);
    console.log(`  Card number: ${targetCardNumber}`);
    
    // Step 1: Find all cards in the "4 Points Promos" set
    console.log('\n📋 Step 1: All cards in "4 Points Promos" set');
    console.log('=' .repeat(40));
    
    const fourPointPromoCards = await new Promise((resolve, reject) => {
        db.all(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE set_name = '4 Points Promos' 
            ORDER BY CAST(card_number AS INTEGER)
            LIMIT 20
        `, (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
    
    console.log(`Found ${fourPointPromoCards.length} cards in "4 Points Promos" set:`);
    
    fourPointPromoCards.forEach((card, index) => {
        console.log(`  ${index + 1}. "${card.name}" - Card #${card.card_number} (${card.type})`);
        console.log(`     Current image URL: ${card.image_url || 'NULL'}`);
        
        // Show different number formats
        const cardNumInt = parseInt(card.card_number);
        const cardNumPadded = cardNumInt.toString().padStart(3, '0');
        console.log(`     Number formats: "${card.card_number}" -> ${cardNumInt} -> "${cardNumPadded}"`);
    });
    
    // Step 2: Check if there's a card with number "1" (which would match "001")
    console.log('\n🔍 Step 2: Looking for card number "1"');
    console.log('=' .repeat(40));
    
    const cardNumberOne = await new Promise((resolve, reject) => {
        db.get(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE set_name = '4 Points Promos' AND card_number = '1'
        `, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
    
    if (cardNumberOne) {
        console.log('✅ FOUND THE MATCHING CARD!');
        console.log(`  Name: "${cardNumberOne.name}"`);
        console.log(`  Set: "${cardNumberOne.set_name}"`);
        console.log(`  Card Number: "${cardNumberOne.card_number}"`);
        console.log(`  Type: "${cardNumberOne.type}"`);
        console.log(`  Current Image URL: "${cardNumberOne.image_url || 'NULL'}"`);
        
        // Show the normalization comparison
        console.log('\n🔄 Normalization Comparison:');
        console.log(`  Database card number: "${cardNumberOne.card_number}"`);
        console.log(`  Filename card number: "${targetCardNumber}"`);
        console.log(`  Database normalized: "${cardNumberOne.card_number.toLowerCase().replace(/[^a-z0-9]/g, '')}"`);
        console.log(`  Filename normalized: "${targetCardNumber.toLowerCase().replace(/[^a-z0-9]/g, '')}"`);
        
        // Show what keys would be generated
        const dbNormalized = cardNumberOne.card_number.toLowerCase().replace(/[^a-z0-9]/g, '');
        const fileNormalized = targetCardNumber.toLowerCase().replace(/[^a-z0-9]/g, '');
        const setNormalized = '4pointpromo';
        
        console.log('\n🔑 Key Generation:');
        console.log(`  Database key: "${setNormalized}_${dbNormalized}"`);
        console.log(`  Filename key: "${setNormalized}_${fileNormalized}"`);
        console.log(`  Keys match: ${setNormalized}_${dbNormalized} === ${setNormalized}_${fileNormalized}`);
        
    } else {
        console.log('❌ No card found with number "1" in "4 Points Promos" set');
        
        // Let's see what card numbers exist in this set
        const allCardNumbers = await new Promise((resolve, reject) => {
            db.all(`
                SELECT card_number, COUNT(*) as count
                FROM cards 
                WHERE set_name = '4 Points Promos' 
                GROUP BY card_number 
                ORDER BY CAST(card_number AS INTEGER)
                LIMIT 10
            `, (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            });
        });
        
        console.log('\n📊 Card numbers in "4 Points Promos" set:');
        allCardNumbers.forEach(row => {
            console.log(`  "${row.card_number}": ${row.count} cards`);
        });
    }
    
    // Step 3: Check the actual image file exists
    console.log('\n📁 Step 3: Verifying image file exists');
    console.log('=' .repeat(40));
    
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    const imageFiles = fs.readdirSync(scrapedImagesPath);
    
    const targetFileExists = imageFiles.includes(targetFilename);
    console.log(`File "${targetFilename}" exists: ${targetFileExists ? '✅ YES' : '❌ NO'}`);
    
    if (targetFileExists) {
        console.log('✅ The image file exists and should match the card!');
        console.log('The issue is in our matching logic - we need to handle leading zeros properly.');
    }
    
    // Step 4: Show the exact issue with our normalization
    console.log('\n❌ Step 4: The Exact Problem');
    console.log('=' .repeat(40));
    
    console.log('The problem is in our normalization function:');
    console.log('  normalizeText("001") = "001"');
    console.log('  normalizeText("1") = "1"');
    console.log('  These are different strings!');
    
    console.log('\nWe need to normalize card numbers by converting to integers first:');
    console.log('  parseInt("001") = 1');
    console.log('  parseInt("1") = 1');
    console.log('  These are the same number!');
    
    db.close();
}

deepCardNumberAnalysis().catch(error => {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
});
