const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

console.log('🔍 Deep Mismatch Analysis...');
console.log('=' .repeat(60));

async function deepMismatchAnalysis() {
    const db = new sqlite3.Database('cards.db');
    
    // Step 1: Find a card that SHOULD have an image but doesn't
    console.log('📋 Step 1: Finding a card without a matching image...');
    
    // Look for a card from a set we know has images, but this specific card doesn't have one
    const candidateCard = await new Promise((resolve, reject) => {
        db.get(`
            SELECT id, name, set_name, card_number, type, image_url 
            FROM cards 
            WHERE set_name = 'Street Fighter' 
            AND image_url IS NOT NULL 
            AND image_url NOT LIKE '/scraped_images/%'
            ORDER BY card_number 
            LIMIT 1
        `, (err, row) => {
            if (err) reject(err);
            else resolve(row);
        });
    });
    
    if (!candidateCard) {
        console.log('❌ No suitable candidate found in Street Fighter set');
        
        // Try a different set
        const alternativeCard = await new Promise((resolve, reject) => {
            db.get(`
                SELECT id, name, set_name, card_number, type, image_url 
                FROM cards 
                WHERE set_name = 'Teenage Mutant Ninja Turtles' 
                AND image_url IS NOT NULL 
                AND image_url NOT LIKE '/scraped_images/%'
                ORDER BY card_number 
                LIMIT 1
            `, (err, row) => {
                if (err) reject(err);
                else resolve(row);
            });
        });
        
        if (!alternativeCard) {
            console.log('❌ No suitable candidate found in Teenage Mutant Ninja Turtles set either');
            db.close();
            return;
        }
        
        console.log('✅ Found candidate card:');
        console.log(`  Name: ${alternativeCard.name}`);
        console.log(`  Set: ${alternativeCard.set_name}`);
        console.log(`  Card Number: ${alternativeCard.card_number}`);
        console.log(`  Type: ${alternativeCard.type}`);
        console.log(`  Current Image URL: ${alternativeCard.image_url}`);
        
        // Step 2: Search for the corresponding image file
        console.log('\n📁 Step 2: Searching for corresponding image file...');
        
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        const imageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
        
        // Try to find a matching image file
        const setCode = 'tmnt'; // Teenage Mutant Ninja Turtles
        const cardNumber = alternativeCard.card_number.padStart(3, '0');
        
        // Look for various possible filename patterns
        const possiblePatterns = [
            `${alternativeCard.name.replace(/[^a-zA-Z0-9]/g, '_')}_${setCode}_${cardNumber}.jpg`,
            `${alternativeCard.name.replace(/\s+/g, '_')}_${setCode}_${cardNumber}.jpg`,
            `${alternativeCard.name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')}_${setCode}_${cardNumber}.jpg`,
            `${setCode}_${cardNumber}.jpg`,
            `tmnt_${cardNumber}.jpg`
        ];
        
        console.log('🔍 Looking for image files with these patterns:');
        possiblePatterns.forEach(pattern => {
            console.log(`  - ${pattern}`);
        });
        
        // Search for exact matches
        const exactMatches = imageFiles.filter(file => possiblePatterns.includes(file));
        console.log(`\n✅ Exact matches found: ${exactMatches.length}`);
        exactMatches.forEach(match => console.log(`  - ${match}`));
        
        // Search for partial matches
        const partialMatches = imageFiles.filter(file => 
            file.includes(setCode) && file.includes(cardNumber)
        );
        console.log(`\n🔍 Partial matches found: ${partialMatches.length}`);
        partialMatches.forEach(match => console.log(`  - ${match}`));
        
        // Search for files with similar card numbers
        const similarNumberMatches = imageFiles.filter(file => 
            file.includes(cardNumber) || file.includes(alternativeCard.card_number)
        );
        console.log(`\n🔢 Files with similar card numbers: ${similarNumberMatches.length}`);
        similarNumberMatches.slice(0, 10).forEach(match => console.log(`  - ${match}`));
        
        // Step 3: Present the comparison
        console.log('\n📊 Step 3: Side-by-Side Comparison');
        console.log('=' .repeat(60));
        console.log('DATABASE RECORD:');
        console.log(`  Name: "${alternativeCard.name}"`);
        console.log(`  Set: "${alternativeCard.set_name}"`);
        console.log(`  Card Number: "${alternativeCard.card_number}"`);
        console.log(`  Type: "${alternativeCard.type}"`);
        console.log(`  Current Image URL: "${alternativeCard.image_url}"`);
        
        if (exactMatches.length > 0) {
            console.log('\nPOTENTIAL MATCHING IMAGE FILE:');
            console.log(`  Filename: "${exactMatches[0]}"`);
            console.log(`  Expected URL: "/scraped_images/${exactMatches[0]}"`);
        } else if (partialMatches.length > 0) {
            console.log('\nCLOSEST MATCHING IMAGE FILE:');
            console.log(`  Filename: "${partialMatches[0]}"`);
            console.log(`  Expected URL: "/scraped_images/${partialMatches[0]}"`);
        } else {
            console.log('\n❌ NO MATCHING IMAGE FILE FOUND');
            console.log('This suggests the image file might not exist or use a different naming pattern.');
        }
        
        // Step 4: Analyze the mismatch
        console.log('\n🔍 Step 4: Mismatch Analysis');
        console.log('=' .repeat(60));
        
        if (exactMatches.length > 0) {
            console.log('✅ EXACT MATCH FOUND!');
            console.log('The image file exists but the matching algorithm failed to find it.');
            console.log('This suggests an issue with the matching logic in our scripts.');
        } else if (partialMatches.length > 0) {
            console.log('⚠️  PARTIAL MATCH FOUND!');
            console.log('The image file exists but with a slightly different name.');
            console.log('This suggests a naming convention mismatch.');
        } else {
            console.log('❌ NO MATCH FOUND!');
            console.log('The image file either:');
            console.log('1. Does not exist in the scraped_images folder');
            console.log('2. Uses a completely different naming pattern');
            console.log('3. Is in a different location');
        }
        
        db.close();
        return;
    }
    
    console.log('✅ Found candidate card:');
    console.log(`  Name: ${candidateCard.name}`);
    console.log(`  Set: ${candidateCard.set_name}`);
    console.log(`  Card Number: ${candidateCard.card_number}`);
    console.log(`  Type: ${candidateCard.type}`);
    console.log(`  Current Image URL: ${candidateCard.image_url}`);
    
    // Step 2: Search for the corresponding image file
    console.log('\n📁 Step 2: Searching for corresponding image file...');
    
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    const imageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    
    // Try to find a matching image file
    const setCode = 'streetfighter'; // Street Fighter
    const cardNumber = candidateCard.card_number.padStart(3, '0');
    
    // Look for various possible filename patterns
    const possiblePatterns = [
        `${candidateCard.name.replace(/[^a-zA-Z0-9]/g, '_')}_${setCode}_${cardNumber}.jpg`,
        `${candidateCard.name.replace(/\s+/g, '_')}_${setCode}_${cardNumber}.jpg`,
        `${candidateCard.name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, '_')}_${setCode}_${cardNumber}.jpg`,
        `${setCode}_${cardNumber}.jpg`,
        `sf_${cardNumber}.jpg`
    ];
    
    console.log('🔍 Looking for image files with these patterns:');
    possiblePatterns.forEach(pattern => {
        console.log(`  - ${pattern}`);
    });
    
    // Search for exact matches
    const exactMatches = imageFiles.filter(file => possiblePatterns.includes(file));
    console.log(`\n✅ Exact matches found: ${exactMatches.length}`);
    exactMatches.forEach(match => console.log(`  - ${match}`));
    
    // Search for partial matches
    const partialMatches = imageFiles.filter(file => 
        file.includes(setCode) && file.includes(cardNumber)
    );
    console.log(`\n🔍 Partial matches found: ${partialMatches.length}`);
    partialMatches.forEach(match => console.log(`  - ${match}`));
    
    // Search for files with similar card numbers
    const similarNumberMatches = imageFiles.filter(file => 
        file.includes(cardNumber) || file.includes(candidateCard.card_number)
    );
    console.log(`\n🔢 Files with similar card numbers: ${similarNumberMatches.length}`);
    similarNumberMatches.slice(0, 10).forEach(match => console.log(`  - ${match}`));
    
    // Step 3: Present the comparison
    console.log('\n📊 Step 3: Side-by-Side Comparison');
    console.log('=' .repeat(60));
    console.log('DATABASE RECORD:');
    console.log(`  Name: "${candidateCard.name}"`);
    console.log(`  Set: "${candidateCard.set_name}"`);
    console.log(`  Card Number: "${candidateCard.card_number}"`);
    console.log(`  Type: "${candidateCard.type}"`);
    console.log(`  Current Image URL: "${candidateCard.image_url}"`);
    
    if (exactMatches.length > 0) {
        console.log('\nPOTENTIAL MATCHING IMAGE FILE:');
        console.log(`  Filename: "${exactMatches[0]}"`);
        console.log(`  Expected URL: "/scraped_images/${exactMatches[0]}"`);
    } else if (partialMatches.length > 0) {
        console.log('\nCLOSEST MATCHING IMAGE FILE:');
        console.log(`  Filename: "${partialMatches[0]}"`);
        console.log(`  Expected URL: "/scraped_images/${partialMatches[0]}"`);
    } else {
        console.log('\n❌ NO MATCHING IMAGE FILE FOUND');
        console.log('This suggests the image file might not exist or use a different naming pattern.');
    }
    
    // Step 4: Analyze the mismatch
    console.log('\n🔍 Step 4: Mismatch Analysis');
    console.log('=' .repeat(60));
    
    if (exactMatches.length > 0) {
        console.log('✅ EXACT MATCH FOUND!');
        console.log('The image file exists but the matching algorithm failed to find it.');
        console.log('This suggests an issue with the matching logic in our scripts.');
    } else if (partialMatches.length > 0) {
        console.log('⚠️  PARTIAL MATCH FOUND!');
        console.log('The image file exists but with a slightly different name.');
        console.log('This suggests a naming convention mismatch.');
    } else {
        console.log('❌ NO MATCH FOUND!');
        console.log('The image file either:');
        console.log('1. Does not exist in the scraped_images folder');
        console.log('2. Uses a completely different naming pattern');
        console.log('3. Is in a different location');
    }
    
    db.close();
}

deepMismatchAnalysis().catch(error => {
    console.error('❌ Analysis failed:', error);
    process.exit(1);
});
