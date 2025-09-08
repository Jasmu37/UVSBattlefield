const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// File paths
const DATABASE_PATH = path.join(__dirname, 'cards.db');
const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');

// Initialize Gemini API
const genAI = new GoogleGenerativeAI('AIzaSyAEz_WLjOWnWBh22Da356Fp2cWjwBh1fY0');

async function readCardNameFromImage(imagePath) {
    try {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        
        // Read image file
        const imageData = fs.readFileSync(imagePath);
        const base64Image = imageData.toString('base64');
        
        const prompt = `Look at this UVS (Universal Fighting System) card image. 
        Please extract ONLY the card name from this image. 
        The card name is usually at the top of the card.
        Return ONLY the card name, nothing else.
        Be very precise with the exact spelling, including any special characters like dots, tildes, or colons.`;
        
        const result = await model.generateContent([
            {
                inlineData: {
                    data: base64Image,
                    mimeType: 'image/jpeg'
                }
            },
            prompt
        ]);
        
        const cardName = result.response.text().trim();
        return cardName;
        
    } catch (error) {
        console.error(`Error reading image ${imagePath}:`, error);
        return null;
    }
}

async function gemini6PointsImageReader() {
    console.log('🤖 Gemini Vision API - 6 Points Promos Image Reader');
    console.log('===================================================');
    
    // API key is hardcoded above
    console.log('✅ Using Gemini API key');
    
    // Step 1: Get official card order from database
    console.log('\n📋 Step 1: Getting official card order from database...');
    
    const db = new sqlite3.Database(DATABASE_PATH);
    
    const officialCards = await new Promise((resolve, reject) => {
        db.all(
            'SELECT name, card_number FROM cards WHERE set_name = ? ORDER BY CAST(card_number AS INTEGER)',
            ["6 Points Promos"],
            (err, rows) => {
                if (err) reject(err);
                else resolve(rows);
            }
        );
    });
    
    console.log(`✅ Found ${officialCards.length} official cards`);
    
    // Step 2: Get all image files
    console.log('\n📁 Step 2: Getting image files...');
    
    const imageFiles = fs.readdirSync(IMAGES_DIR)
        .filter(file => file.endsWith('.jpg'))
        .sort();
    
    console.log(`✅ Found ${imageFiles.length} image files`);
    
    // Step 3: Read card names from images using Gemini
    console.log('\n🤖 Step 3: Reading card names from images using Gemini Vision API...');
    console.log('This may take a few minutes...');
    
    const imageCardData = [];
    
    for (let i = 0; i < imageFiles.length; i++) {
        const filename = imageFiles[i];
        const imagePath = path.join(IMAGES_DIR, filename);
        
        console.log(`📷 Processing ${i + 1}/${imageFiles.length}: ${filename}`);
        
        const cardName = await readCardNameFromImage(imagePath);
        
        if (cardName) {
            imageCardData.push({
                filename: filename,
                cardName: cardName,
                index: i
            });
            console.log(`   ✅ Found: "${cardName}"`);
        } else {
            console.log(`   ❌ Failed to read card name`);
        }
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Step 4: Cross-reference and create mapping
    console.log('\n🔗 Step 4: Cross-referencing with database order...');
    
    const renameMapping = [];
    const unmatchedCards = [];
    const unmatchedImages = [...imageCardData];
    
    for (let i = 0; i < officialCards.length; i++) {
        const officialCard = officialCards[i];
        const targetNumber = i + 1;
        const targetFilename = `6pointpromo_${targetNumber}.jpg`;
        
        // Find matching image by card name
        const matchingImageIndex = unmatchedImages.findIndex(img => 
            img.cardName.toLowerCase().trim() === officialCard.name.toLowerCase().trim()
        );
        
        if (matchingImageIndex !== -1) {
            const matchingImage = unmatchedImages[matchingImageIndex];
            unmatchedImages.splice(matchingImageIndex, 1);
            
            renameMapping.push({
                currentFile: matchingImage.filename,
                newFile: targetFilename,
                cardName: officialCard.name,
                dbNumber: officialCard.card_number,
                newNumber: targetNumber
            });
            
            console.log(`   ✅ ${matchingImage.filename} → ${targetFilename} ("${officialCard.name}")`);
        } else {
            unmatchedCards.push(officialCard);
            console.log(`   ❌ No image found for "${officialCard.name}"`);
        }
    }
    
    // Step 5: Generate rename script
    console.log('\n📝 Step 5: Generating rename script...');
    
    let renameScript = `const fs = require('fs');\nconst path = require('path');\n\n`;
    renameScript += `const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');\n\n`;
    renameScript += `const RENAME_MAPPING = [\n`;
    
    renameMapping.forEach(mapping => {
        renameScript += `  { currentFile: "${mapping.currentFile}", newFile: "${mapping.newFile}", cardName: "${mapping.cardName}" },\n`;
    });
    
    renameScript += `];\n\n`;
    renameScript += `async function executeRename() {\n`;
    renameScript += `  console.log('🔄 Starting 6 Points Promos image rename...');\n`;
    renameScript += `  \n`;
    renameScript += `  for (const mapping of RENAME_MAPPING) {\n`;
    renameScript += `    const oldPath = path.join(IMAGES_DIR, mapping.currentFile);\n`;
    renameScript += `    const newPath = path.join(IMAGES_DIR, mapping.newFile);\n`;
    renameScript += `    \n`;
    renameScript += `    if (fs.existsSync(oldPath)) {\n`;
    renameScript += `      fs.renameSync(oldPath, newPath);\n`;
    renameScript += `      console.log(\`✅ \${mapping.currentFile} → \${mapping.newFile} ("\${mapping.cardName}")\`);\n`;
    renameScript += `    } else {\n`;
    renameScript += `      console.log(\`❌ File not found: \${mapping.currentFile}\`);\n`;
    renameScript += `    }\n`;
    renameScript += `  }\n`;
    renameScript += `  \n`;
    renameScript += `  console.log('🎉 Rename completed!');\n`;
    renameScript += `}\n\n`;
    renameScript += `executeRename().catch(console.error);`;
    
    // Save the rename script
    const scriptPath = path.join(__dirname, 'execute_6points_rename.js');
    fs.writeFileSync(scriptPath, renameScript);
    
    console.log(`✅ Rename script saved to: ${scriptPath}`);
    
    // Step 6: Summary
    console.log('\n📊 Summary:');
    console.log(`   Matched: ${renameMapping.length}/${officialCards.length} cards`);
    console.log(`   Unmatched cards: ${unmatchedCards.length}`);
    console.log(`   Unmatched images: ${unmatchedImages.length}`);
    
    if (unmatchedCards.length > 0) {
        console.log('\n❌ Unmatched cards:');
        unmatchedCards.forEach(card => console.log(`   - "${card.name}"`));
    }
    
    if (unmatchedImages.length > 0) {
        console.log('\n❌ Unmatched images:');
        unmatchedImages.forEach(img => console.log(`   - ${img.filename} ("${img.cardName}")`));
    }
    
    console.log(`\n🚀 Ready to execute! Run: node execute_6points_rename.js`);
    
    db.close();
}

gemini6PointsImageReader().catch(console.error);
