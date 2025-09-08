const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// File paths
const DATABASE_PATH = path.join(__dirname, 'cards.db');
const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');

// Enhanced fuzzy matching function
function fuzzyMatch(dbName, imageName) {
    // Normalize both names
    const normalize = (name) => {
        return name
            .toLowerCase()
            .replace(/[•·]/g, '') // Remove bullet points
            .replace(/\.\./g, '') // Remove double dots
            .replace(/…/g, '...') // Normalize ellipsis
            .replace(/\s+/g, ' ') // Normalize spaces
            .trim();
    };
    
    const normalizedDb = normalize(dbName);
    const normalizedImage = normalize(imageName);
    
    // Exact match after normalization
    if (normalizedDb === normalizedImage) {
        return 100;
    }
    
    // Check if one contains the other
    if (normalizedDb.includes(normalizedImage) || normalizedImage.includes(normalizedDb)) {
        return 90;
    }
    
    // Check for partial matches (for names like "Joe Hill" vs "JOE HILL")
    const dbWords = normalizedDb.split(' ');
    const imageWords = normalizedImage.split(' ');
    
    let matchingWords = 0;
    for (const dbWord of dbWords) {
        for (const imageWord of imageWords) {
            if (dbWord === imageWord || dbWord.includes(imageWord) || imageWord.includes(dbWord)) {
                matchingWords++;
                break;
            }
        }
    }
    
    const wordMatchPercent = (matchingWords / Math.max(dbWords.length, imageWords.length)) * 100;
    
    return wordMatchPercent;
}

async function enhanced6PointsMatcher() {
    console.log('🔧 Enhanced 6 Points Promos Matcher with Fuzzy Logic');
    console.log('==================================================');
    
    // Get the results from the previous Gemini scan
    console.log('\n📋 Reading previous Gemini results...');
    
    // Database cards (in correct order)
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
    
    // Image data from Gemini (based on the output above)
    const imageCardData = [
        { filename: "6pointpromo_(10).jpg", cardName: "Ominous Relic" },
        { filename: "6pointpromo_(11).jpg", cardName: "Stand Off" },
        { filename: "6pointpromo_(12).jpg", cardName: "Orochi Power" },
        { filename: "6pointpromo_(13).jpg", cardName: "Bastet" },
        { filename: "6pointpromo_(14).jpg", cardName: "Rose's Piano" },
        { filename: "6pointpromo_(15).jpg", cardName: "Good & Evil" },
        { filename: "6pointpromo_(16).jpg", cardName: "Sky Noah" },
        { filename: "6pointpromo_(18).jpg", cardName: "The Time Gate" },
        { filename: "6pointpromo_(3).jpg", cardName: "Welcome Fighters!" },
        { filename: "6pointpromo_(5).jpg", cardName: "Aircraft Carrier Trautman" },
        { filename: "6pointpromo_(6).jpg", cardName: "•KIRK POLKA•" },
        { filename: "6pointpromo_(7).jpg", cardName: "Bernstein Stadium" },
        { filename: "6pointpromo_(8).jpg", cardName: "• MIKE LOWE •" },
        { filename: "6pointpromo_(9).jpg", cardName: "•PAUL BITTNER•" },
        { filename: "6pointpromo_1.jpg", cardName: "Approaching Armada" },
        { filename: "6pointpromo_10.jpg", cardName: "Penance" },
        { filename: "6pointpromo_11.jpg", cardName: "UFS House" },
        { filename: "6pointpromo_12.jpg", cardName: "When the Moon Comes Over the Mountain..." },
        { filename: "6pointpromo_13.jpg", cardName: "Smug Satisfaction" },
        { filename: "6pointpromo_14.jpg", cardName: "..VESPERA.." },
        { filename: "6pointpromo_15.jpg", cardName: "•ROY•" },
        { filename: "6pointpromo_16.jpg", cardName: "Meddling with Higher Powers" },
        { filename: "6pointpromo_17.jpg", cardName: "•TEMUJIN•" },
        { filename: "6pointpromo_18.jpg", cardName: "•YI SHAN•" },
        { filename: "6pointpromo_19.jpg", cardName: "•ZHAO DAIYU•" },
        { filename: "6pointpromo_2.jpg", cardName: "••NEHTALI••" },
        { filename: "6pointpromo_20.jpg", cardName: "•SASHA•" },
        { filename: "6pointpromo_21.jpg", cardName: "•ZI MEI•" },
        { filename: "6pointpromo_22.jpg", cardName: "•TRUONG•" },
        { filename: "6pointpromo_23.jpg", cardName: "Red Horizon" },
        { filename: "6pointpromo_24.jpg", cardName: "Tides of Vengeance" },
        { filename: "6pointpromo_34.jpg", cardName: "Uncovered Ruins" },
        { filename: "6pointpromo_35.jpg", cardName: "Fructidor" },
        { filename: "6pointpromo_36.jpg", cardName: "Galactica Phantom.." },
        { filename: "6pointpromo_37.jpg", cardName: "..CLARK.." },
        { filename: "6pointpromo_38.jpg", cardName: "..MATURE.." },
        { filename: "6pointpromo_39.jpg", cardName: "•MR. KARATE•" },
        { filename: "6pointpromo_40.jpg", cardName: "..SAIKI.." },
        { filename: "6pointpromo_41.jpg", cardName: "..SHEN.." },
        { filename: "6pointpromo_42.jpg", cardName: "..VICE.." },
        { filename: "6pointpromo_43.jpg", cardName: "A Brother's Concern" },
        { filename: "6pointpromo_44.jpg", cardName: "Agent Team" },
        { filename: "6pointpromo_45.jpg", cardName: "An Unheard Voice" },
        { filename: "6pointpromo_46.jpg", cardName: "Bojutsu Arts" },
        { filename: "6pointpromo_47.jpg", cardName: "Clandestine Research" },
        { filename: "6pointpromo_48.jpg", cardName: "Contacting Heidern" },
        { filename: "6pointpromo_49.jpg", cardName: "Demon of Kyokugenryu" },
        { filename: "6pointpromo_50.jpg", cardName: "Discussing the Future" },
        { filename: "6pointpromo_51.jpg", cardName: "Escaping Fate" },
        { filename: "6pointpromo_52.jpg", cardName: "Forbidden Knowledge" },
        { filename: "6pointpromo_53.jpg", cardName: "Going Undercover" },
        { filename: "6pointpromo_54.jpg", cardName: "Heidern's Determination" },
        { filename: "6pointpromo_55.jpg", cardName: "Orochi Discovery" },
        { filename: "6pointpromo_56.jpg", cardName: "Over 65,000!" },
        { filename: "6pointpromo_57.jpg", cardName: "Preparing Herself" },
        { filename: "6pointpromo_58.jpg", cardName: "Sky Noah Archives" },
        { filename: "6pointpromo_59.jpg", cardName: "So Sweetdiculous" },
        { filename: "6pointpromo_60.jpg", cardName: "Supporting Teammates" },
        { filename: "6pointpromo_61.jpg", cardName: "Surrounded By Fools" },
        { filename: "6pointpromo_62.jpg", cardName: "Tengu Assassin" },
        { filename: "6pointpromo_63.jpg", cardName: "The One Who Rules Time" },
        { filename: "6pointpromo_64.jpg", cardName: "Yata Mirror Restored" },
        { filename: "6pointpromo_65.jpg", cardName: "...IORI..." },
        { filename: "6pointpromo_66.jpg", cardName: "...KYO..." },
        { filename: "6pointpromo_67.jpg", cardName: "MAI۰۰۰" },
        { filename: "6pointpromo_68.jpg", cardName: "2012 World Championships" },
        { filename: "6pointpromo_69.jpg", cardName: "•KYO•" },
        { filename: "6pointpromo_70.jpg", cardName: "•MAI•" },
        { filename: "6pointpromo_71.jpg", cardName: "•TERRY•" },
        { filename: "6pointpromo_72.jpg", cardName: "••ANDREW OLEXA••" },
        { filename: "6pointpromo_9.jpg", cardName: "Holiday Cheer" },
        { filename: "6pointpromo_hm.jpg", cardName: "•JOE HILL•" }
    ];
    
    console.log(`✅ Database: ${officialCards.length} cards`);
    console.log(`✅ Images: ${imageCardData.length} cards`);
    
    // Enhanced matching with fuzzy logic
    console.log('\n🔗 Enhanced matching with fuzzy logic...');
    
    const renameMapping = [];
    const unmatchedCards = [];
    const unmatchedImages = [...imageCardData];
    
    for (let i = 0; i < officialCards.length; i++) {
        const officialCard = officialCards[i];
        const targetNumber = i + 1;
        const targetFilename = `6pointpromo_${targetNumber}.jpg`;
        
        // Find best match using fuzzy logic
        let bestMatch = null;
        let bestScore = 0;
        let bestIndex = -1;
        
        for (let j = 0; j < unmatchedImages.length; j++) {
            const imageCard = unmatchedImages[j];
            const score = fuzzyMatch(officialCard.name, imageCard.cardName);
            
            if (score > bestScore && score >= 80) { // 80% threshold
                bestMatch = imageCard;
                bestScore = score;
                bestIndex = j;
            }
        }
        
        if (bestMatch) {
            unmatchedImages.splice(bestIndex, 1);
            
            renameMapping.push({
                currentFile: bestMatch.filename,
                newFile: targetFilename,
                cardName: officialCard.name,
                imageName: bestMatch.cardName,
                matchScore: bestScore
            });
            
            console.log(`   ✅ ${bestMatch.filename} → ${targetFilename} ("${officialCard.name}" ≈ "${bestMatch.cardName}" ${bestScore.toFixed(0)}%)`);
        } else {
            unmatchedCards.push(officialCard);
            console.log(`   ❌ No match for "${officialCard.name}"`);
        }
    }
    
    // Generate enhanced rename script
    console.log('\n📝 Generating enhanced rename script...');
    
    let renameScript = `const fs = require('fs');\nconst path = require('path');\n\n`;
    renameScript += `const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');\n\n`;
    renameScript += `// Enhanced mapping with fuzzy matching\n`;
    renameScript += `const RENAME_MAPPING = [\n`;
    
    renameMapping.forEach(mapping => {
        renameScript += `  { currentFile: "${mapping.currentFile}", newFile: "${mapping.newFile}", cardName: "${mapping.cardName}", imageName: "${mapping.imageName}", score: ${mapping.matchScore.toFixed(0)} },\n`;
    });
    
    renameScript += `];\n\n`;
    renameScript += `async function executeEnhancedRename() {\n`;
    renameScript += `  console.log('🚀 Enhanced 6 Points Promos Rename');\n`;
    renameScript += `  console.log(\`Renaming \${RENAME_MAPPING.length} files...\`);\n`;
    renameScript += `  \n`;
    renameScript += `  for (const mapping of RENAME_MAPPING) {\n`;
    renameScript += `    const oldPath = path.join(IMAGES_DIR, mapping.currentFile);\n`;
    renameScript += `    const newPath = path.join(IMAGES_DIR, mapping.newFile);\n`;
    renameScript += `    \n`;
    renameScript += `    if (fs.existsSync(oldPath)) {\n`;
    renameScript += `      fs.renameSync(oldPath, newPath);\n`;
    renameScript += `      console.log(\`✅ \${mapping.currentFile} → \${mapping.newFile} (\${mapping.score}% match)\`);\n`;
    renameScript += `    } else {\n`;
    renameScript += `      console.log(\`❌ File not found: \${mapping.currentFile}\`);\n`;
    renameScript += `    }\n`;
    renameScript += `  }\n`;
    renameScript += `  \n`;
    renameScript += `  console.log('🎉 Enhanced rename completed!');\n`;
    renameScript += `}\n\n`;
    renameScript += `executeEnhancedRename().catch(console.error);`;
    
    // Save the enhanced rename script
    const scriptPath = path.join(__dirname, 'execute_enhanced_6points_rename.js');
    fs.writeFileSync(scriptPath, renameScript);
    
    console.log(`✅ Enhanced rename script saved to: ${scriptPath}`);
    
    // Summary
    console.log('\n📊 Enhanced Summary:');
    console.log(`   Matched: ${renameMapping.length}/${officialCards.length} cards`);
    console.log(`   Unmatched: ${unmatchedCards.length} cards`);
    
    if (unmatchedCards.length > 0) {
        console.log('\n❌ Still unmatched:');
        unmatchedCards.forEach(card => console.log(`   - "${card.name}"`));
    }
    
    console.log(`\n🚀 Ready! Run: node execute_enhanced_6points_rename.js`);
    
    db.close();
}

enhanced6PointsMatcher().catch(console.error);

