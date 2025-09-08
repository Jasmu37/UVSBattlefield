const fs = require('fs');
const path = require('path');

// Official database order (1-72)
const OFFICIAL_ORDER = [
    "Approaching Armada",
    "··Nehtali··",
    "Welcome Fighters!",
    "·Joe Hill·",
    "Aircraft Carrier Trautman",
    "·Kirk Polka·",
    "Bernstein Stadium",
    "·Mike Lowe·",
    "·Paul Bittner·",
    "Ominous Relic",
    "Stand Off",
    "Orochi Power",
    "Bastet",
    "Rose's Piano",
    "Good & Evil",
    "Sky Noah",
    "Holiday Cheer",
    "The Time Gate",
    "Penance",
    "Uncovered Ruins",
    "UFS House",
    "Fructidor",
    "Galactica Phantom··",
    "When the Moon Comes Over the Mountain…",
    "··Clark··",
    "Smug Satisfaction",
    "··Mature··",
    "··Vespera··",
    "·Mr. Karate·",
    "·Roy·",
    "Meddling With Higher Powers",
    "··Saiki··",
    "·Temujin·",
    "··Shen··",
    "··Vice··",
    "·Yi Shan·",
    "·Zhao Daiyu·",
    "A Brother's Concern",
    "·Sasha·",
    "Agent Team",
    "·Zi Mei·",
    "An Unheard Voice",
    "·Truong·",
    "Bojutsu Arts",
    "Clandestine Research",
    "Red Horizon",
    "Contacting Heidern",
    "Tides of Vengeance",
    "Demon of Kyokugenryu",
    "Discussing the Future",
    "Escaping Fate",
    "Forbidden Knowledge",
    "Going Undercover",
    "Heidern's Determination",
    "Orochi Discovery",
    "Over 65,000!",
    "Preparing Herself",
    "Sky Noah Archives",
    "So Sweetdiculous",
    "Supporting Teammates",
    "Surrounded By Fools",
    "Tengu Assassin",
    "The One Who Rules Time",
    "Yata Mirror Restored",
    "···Iori···",
    "···Kyo···",
    "···Mai···",
    "2012 World Championships",
    "·Kyo·",
    "·Mai·",
    "·Terry·",
    "··Andrew Olexa··"
];

// Gemini results (filename -> card name)
const GEMINI_RESULTS = {
    "6pointpromo_(10).jpg": "Ominous Relic",
    "6pointpromo_(11).jpg": "Stand Off",
    "6pointpromo_(12).jpg": "Orochi Power",
    "6pointpromo_(13).jpg": "Bastet",
    "6pointpromo_(14).jpg": "Rose's Piano",
    "6pointpromo_(15).jpg": "Good & Evil",
    "6pointpromo_(16).jpg": "Sky Noah",
    "6pointpromo_(18).jpg": "The Time Gate",
    "6pointpromo_(3).jpg": "Welcome Fighters!",
    "6pointpromo_(5).jpg": "Aircraft Carrier Trautman",
    "6pointpromo_(6).jpg": "•KIRK POLKA•",
    "6pointpromo_(7).jpg": "Bernstein Stadium",
    "6pointpromo_(8).jpg": "• MIKE LOWE •",
    "6pointpromo_(9).jpg": "•PAUL BITTNER•",
    "6pointpromo_1.jpg": "Approaching Armada",
    "6pointpromo_10.jpg": "Penance",
    "6pointpromo_11.jpg": "UFS House",
    "6pointpromo_12.jpg": "When the Moon Comes Over the Mountain...",
    "6pointpromo_13.jpg": "Smug Satisfaction",
    "6pointpromo_14.jpg": "..VESPERA..",
    "6pointpromo_15.jpg": "•ROY•",
    "6pointpromo_16.jpg": "Meddling with Higher Powers",
    "6pointpromo_17.jpg": "•TEMUJIN•",
    "6pointpromo_18.jpg": "•YI SHAN•",
    "6pointpromo_19.jpg": "•ZHAO DAIYU•",
    "6pointpromo_2.jpg": "••NEHTALI••",
    "6pointpromo_20.jpg": "•SASHA•",
    "6pointpromo_21.jpg": "•ZI MEI•",
    "6pointpromo_22.jpg": "•TRUONG•",
    "6pointpromo_23.jpg": "Red Horizon",
    "6pointpromo_24.jpg": "Tides of Vengeance",
    "6pointpromo_34.jpg": "Uncovered Ruins",
    "6pointpromo_35.jpg": "Fructidor",
    "6pointpromo_36.jpg": "Galactica Phantom..",
    "6pointpromo_37.jpg": "..CLARK..",
    "6pointpromo_38.jpg": "..MATURE..",
    "6pointpromo_39.jpg": "•MR. KARATE•",
    "6pointpromo_40.jpg": "..SAIKI..",
    "6pointpromo_41.jpg": "..SHEN..",
    "6pointpromo_42.jpg": "..VICE..",
    "6pointpromo_43.jpg": "A Brother's Concern",
    "6pointpromo_44.jpg": "Agent Team",
    "6pointpromo_45.jpg": "An Unheard Voice",
    "6pointpromo_46.jpg": "Bojutsu Arts",
    "6pointpromo_47.jpg": "Clandestine Research",
    "6pointpromo_48.jpg": "Contacting Heidern",
    "6pointpromo_49.jpg": "Demon of Kyokugenryu",
    "6pointpromo_50.jpg": "Discussing the Future",
    "6pointpromo_51.jpg": "Escaping Fate",
    "6pointpromo_52.jpg": "Forbidden Knowledge",
    "6pointpromo_53.jpg": "Going Undercover",
    "6pointpromo_54.jpg": "Heidern's Determination",
    "6pointpromo_55.jpg": "Orochi Discovery",
    "6pointpromo_56.jpg": "Over 65,000!",
    "6pointpromo_57.jpg": "Preparing Herself",
    "6pointpromo_58.jpg": "Sky Noah Archives",
    "6pointpromo_59.jpg": "So Sweetdiculous",
    "6pointpromo_60.jpg": "Supporting Teammates",
    "6pointpromo_61.jpg": "Surrounded By Fools",
    "6pointpromo_62.jpg": "Tengu Assassin",
    "6pointpromo_63.jpg": "The One Who Rules Time",
    "6pointpromo_64.jpg": "Yata Mirror Restored",
    "6pointpromo_65.jpg": "...IORI...",
    "6pointpromo_66.jpg": "...KYO...",
    "6pointpromo_67.jpg": "MAI۰۰۰",
    "6pointpromo_68.jpg": "2012 World Championships",
    "6pointpromo_69.jpg": "•KYO•",
    "6pointpromo_70.jpg": "•MAI•",
    "6pointpromo_71.jpg": "•TERRY•",
    "6pointpromo_72.jpg": "••ANDREW OLEXA••",
    "6pointpromo_9.jpg": "Holiday Cheer",
    "6pointpromo_hm.jpg": "•JOE HILL•"
};

// Normalize function to handle character variations
function normalize(name) {
    return name
        .toLowerCase()
        .replace(/[•·]/g, '') // Remove bullet points
        .replace(/\.\./g, '') // Remove double dots  
        .replace(/…/g, '...') // Normalize ellipsis
        .replace(/۰/g, '') // Remove special characters
        .replace(/\s+/g, ' ') // Normalize spaces
        .trim();
}

function findImageForCard(cardName) {
    const normalizedCard = normalize(cardName);
    
    // Look for exact or close matches
    for (const [filename, imageName] of Object.entries(GEMINI_RESULTS)) {
        const normalizedImage = normalize(imageName);
        
        // Exact match
        if (normalizedCard === normalizedImage) {
            return filename;
        }
        
        // Contains match (for longer names)
        if (normalizedCard.includes(normalizedImage) || normalizedImage.includes(normalizedCard)) {
            return filename;
        }
        
        // Word-by-word match for names like "Joe Hill" vs "JOE HILL"
        const cardWords = normalizedCard.split(' ');
        const imageWords = normalizedImage.split(' ');
        
        if (cardWords.length === imageWords.length) {
            let allMatch = true;
            for (let i = 0; i < cardWords.length; i++) {
                if (cardWords[i] !== imageWords[i]) {
                    allMatch = false;
                    break;
                }
            }
            if (allMatch) {
                return filename;
            }
        }
    }
    
    return null;
}

function createDirectRenameScript() {
    console.log('🎯 Direct 6 Points Promos Rename Mapper');
    console.log('=====================================');
    
    const renameCommands = [];
    let matchedCount = 0;
    
    console.log('\n🔗 Mapping cards to images:');
    
    for (let i = 0; i < OFFICIAL_ORDER.length; i++) {
        const cardName = OFFICIAL_ORDER[i];
        const targetNumber = i + 1;
        const targetFilename = `6pointpromo_${targetNumber}.jpg`;
        
        const sourceFilename = findImageForCard(cardName);
        
        if (sourceFilename) {
            matchedCount++;
            renameCommands.push({
                from: sourceFilename,
                to: targetFilename,
                cardName: cardName
            });
            console.log(`   ✅ ${targetNumber}: "${cardName}" → ${sourceFilename} → ${targetFilename}`);
        } else {
            console.log(`   ❌ ${targetNumber}: "${cardName}" → NO MATCH FOUND`);
        }
    }
    
    // Generate the rename script
    console.log('\n📝 Generating rename script...');
    
    let scriptContent = `const fs = require('fs');\nconst path = require('path');\n\n`;
    scriptContent += `const IMAGES_DIR = path.join(__dirname, 'final_images', '6pointpromo');\n\n`;
    scriptContent += `console.log('🚀 Executing 6 Points Promos Sequential Rename');\nconsole.log('===============================================');\n\n`;
    
    renameCommands.forEach((cmd, index) => {
        scriptContent += `// ${index + 1}. "${cmd.cardName}"\n`;
        scriptContent += `const oldPath${index + 1} = path.join(IMAGES_DIR, '${cmd.from}');\n`;
        scriptContent += `const newPath${index + 1} = path.join(IMAGES_DIR, '${cmd.to}');\n`;
        scriptContent += `if (fs.existsSync(oldPath${index + 1})) {\n`;
        scriptContent += `    fs.renameSync(oldPath${index + 1}, newPath${index + 1});\n`;
        scriptContent += `    console.log('✅ ${cmd.from} → ${cmd.to}');\n`;
        scriptContent += `} else {\n`;
        scriptContent += `    console.log('❌ File not found: ${cmd.from}');\n`;
        scriptContent += `}\n\n`;
    });
    
    scriptContent += `console.log('🎉 Sequential rename completed!');\n`;
    scriptContent += `console.log('All 6 Points Promos images should now be named 6pointpromo_1.jpg through 6pointpromo_72.jpg');`;
    
    // Save the script
    const scriptPath = path.join(__dirname, 'execute_sequential_6points_rename.js');
    fs.writeFileSync(scriptPath, scriptContent);
    
    console.log(`✅ Rename script saved to: ${scriptPath}`);
    
    // Summary
    console.log('\n📊 Final Summary:');
    console.log(`   Matched: ${matchedCount}/${OFFICIAL_ORDER.length} cards`);
    console.log(`   Success rate: ${((matchedCount / OFFICIAL_ORDER.length) * 100).toFixed(1)}%`);
    
    console.log(`\n🚀 Ready to execute! Run: node execute_sequential_6points_rename.js`);
}

createDirectRenameScript();

