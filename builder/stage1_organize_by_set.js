const fs = require('fs');
const path = require('path');

console.log('📁 STAGE 1: ORGANIZING IMAGES BY SET CODE');
console.log('=' .repeat(60));

// Known set codes from our translation map
const knownSetCodes = [
    '4pointpromo', 'aot02', 'battleforpower', 'capcomleaguekit', 'cr02', 
    'cuttingedge', 'darkpath', 'darkstalkerstin', 'darkstalkers', 'deadlyground', 
    'domination', 'fightfor', 'flamesoffame', 'flashofblades', 'fng', 
    'highercalibur', 'indines', 'kingoffighters', 'kofxiii', 'legacypromo', 
    'megaman', 'mha01', 'mha02', 'mha03', 'mha04', 'mha05', 'mha06', 
    'mhademo', 'mortalkombat', 'neomax', 'penny', 'platinum', 'redhorizon', 
    'realmofmidnight', 'riseofmasters', 'rot', 'ryuvsakuma', 'snk', 
    'soularena', 'soulcalibur3', 'streetfighter', 'tmnt01', 'tov', 
    'warhammer', 'warriorsdream', 'warriorsofthenight', 'yyh', 'yyhdt'
];

// Function to extract set code from filename
function extractSetCode(filename) {
    const filenameWithoutExt = filename.replace('.jpg', '');
    
    // Pattern 1: setcode_number (e.g., "aot02_001.jpg")
    const setNumberMatch = filenameWithoutExt.match(/^([a-z0-9]+)_(\d+)$/);
    if (setNumberMatch) {
        return setNumberMatch[1];
    }
    
    // Pattern 2: name_setcode_number (e.g., "ken_streetfighter_100.jpg")
    const nameSetNumberMatch = filenameWithoutExt.match(/^(.+)_([a-z0-9]+)_(\d+)$/);
    if (nameSetNumberMatch) {
        return nameSetNumberMatch[2];
    }
    
    // Pattern 3: setcode_name_number (e.g., "streetfighter_ken_100.jpg")
    const setNameNumberMatch = filenameWithoutExt.match(/^([a-z0-9]+)_(.+)_(\d+)$/);
    if (setNameNumberMatch) {
        return setNameNumberMatch[1];
    }
    
    return null;
}

// Function to check if set code is known
function isKnownSetCode(setCode) {
    return knownSetCodes.includes(setCode);
}

async function organizeBySet() {
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    
    // Check if scraped_images folder exists
    if (!fs.existsSync(scrapedImagesPath)) {
        console.error('❌ scraped_images folder not found!');
        return;
    }
    
    // Get all image files
    const allImageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    console.log(`📁 Found ${allImageFiles.length} image files to process`);
    
    // Statistics
    let organizedFiles = 0;
    let unknownPatternFiles = 0;
    let setFoldersCreated = 0;
    const setStats = new Map();
    
    console.log('\n🔄 Processing files...');
    
    for (const imageFile of allImageFiles) {
        try {
            // Extract set code from filename
            const setCode = extractSetCode(imageFile);
            
            if (setCode && isKnownSetCode(setCode)) {
                // Create set-specific subfolder
                const setFolderPath = path.join(scrapedImagesPath, setCode);
                if (!fs.existsSync(setFolderPath)) {
                    fs.mkdirSync(setFolderPath, { recursive: true });
                    setFoldersCreated++;
                    console.log(`  📁 Created folder: ${setCode}/`);
                }
                
                // Move file to set folder
                const sourcePath = path.join(scrapedImagesPath, imageFile);
                const destPath = path.join(setFolderPath, imageFile);
                
                fs.renameSync(sourcePath, destPath);
                organizedFiles++;
                
                // Track statistics per set
                if (!setStats.has(setCode)) {
                    setStats.set(setCode, 0);
                }
                setStats.set(setCode, setStats.get(setCode) + 1);
                
                if (organizedFiles % 500 === 0) {
                    console.log(`  Organized ${organizedFiles} files...`);
                }
            } else {
                // File doesn't match known patterns - leave it in main folder
                unknownPatternFiles++;
            }
        } catch (error) {
            console.error(`❌ Error processing ${imageFile}: ${error.message}`);
        }
    }
    
    // Create summary
    const summary = {
        totalFiles: allImageFiles.length,
        organizedFiles: organizedFiles,
        unknownPatternFiles: unknownPatternFiles,
        setFoldersCreated: setFoldersCreated,
        timestamp: new Date().toISOString(),
        setBreakdown: Array.from(setStats.entries()).map(([setCode, count]) => ({
            setCode,
            fileCount: count
        })).sort((a, b) => b.fileCount - a.fileCount)
    };
    
    fs.writeFileSync('stage1_organization_summary.json', JSON.stringify(summary, null, 2));
    
    // Print results
    console.log('\n🎉 STAGE 1 ORGANIZATION COMPLETE!');
    console.log('=' .repeat(60));
    console.log(`📊 SUMMARY:`);
    console.log(`  Total image files: ${allImageFiles.length}`);
    console.log(`  Organized into set folders: ${organizedFiles}`);
    console.log(`  Left in main folder (unknown patterns): ${unknownPatternFiles}`);
    console.log(`  Set folders created: ${setFoldersCreated}`);
    
    console.log(`\n📁 FOLDER STRUCTURE:`);
    console.log(`  scraped_images/ → ${unknownPatternFiles} files (unknown patterns)`);
    
    if (summary.setBreakdown.length > 0) {
        console.log(`\n📋 SET FOLDERS CREATED:`);
        console.log('=' .repeat(40));
        
        summary.setBreakdown.forEach((set, index) => {
            console.log(`${(index + 1).toString().padStart(3)}. ${set.setCode}/ → ${set.fileCount} files`);
        });
    }
    
    console.log(`\n📄 Summary saved to: stage1_organization_summary.json`);
    
    // Show some unknown pattern files for reference
    if (unknownPatternFiles > 0) {
        console.log(`\n❓ FILES WITH UNKNOWN PATTERNS (left in main folder):`);
        console.log('=' .repeat(50));
        
        const unknownFiles = allImageFiles.filter(file => {
            const setCode = extractSetCode(file);
            return !setCode || !isKnownSetCode(setCode);
        });
        
        unknownFiles.slice(0, 15).forEach(file => {
            console.log(`  ${file}`);
        });
        
        if (unknownFiles.length > 15) {
            console.log(`  ... and ${unknownFiles.length - 15} more`);
        }
    }
}

organizeBySet().catch(error => {
    console.error('❌ Organization failed:', error);
    process.exit(1);
});
