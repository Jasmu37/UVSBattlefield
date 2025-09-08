const fs = require('fs');
const path = require('path');

console.log('📋 Extracting Unmapped Set Codes');
console.log('=' .repeat(50));

async function getUnmappedSetCodes() {
    // Get all image files
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    const imageFiles = fs.readdirSync(scrapedImagesPath).filter(file => file.endsWith('.jpg'));
    
    console.log(`📁 Found ${imageFiles.length} image files`);
    
    // Extract set codes from filenames
    const setCodeCounts = new Map();
    const setCodeExamples = new Map();
    
    imageFiles.forEach(imageFile => {
        const filenameWithoutExt = imageFile.replace('.jpg', '');
        
        // Parse set code from filename patterns
        let setCode = null;
        
        // Pattern 1: setcode_number
        const setNumberMatch = filenameWithoutExt.match(/^([a-z0-9]+)_(\d+)$/);
        if (setNumberMatch) {
            setCode = setNumberMatch[1];
        }
        
        // Pattern 2: name_setcode_number
        const nameSetNumberMatch = filenameWithoutExt.match(/^(.+)_([a-z0-9]+)_(\d+)$/);
        if (nameSetNumberMatch) {
            setCode = nameSetNumberMatch[2];
        }
        
        // Pattern 3: setcode_name_number
        const setNameNumberMatch = filenameWithoutExt.match(/^([a-z0-9]+)_(.+)_(\d+)$/);
        if (setNameNumberMatch) {
            setCode = setNameNumberMatch[1];
        }
        
        if (setCode) {
            if (!setCodeCounts.has(setCode)) {
                setCodeCounts.set(setCode, 0);
                setCodeExamples.set(setCode, []);
            }
            
            setCodeCounts.set(setCode, setCodeCounts.get(setCode) + 1);
            
            if (setCodeExamples.get(setCode).length < 2) {
                setCodeExamples.get(setCode).push(imageFile);
            }
        }
    });
    
    // Sort by count (most frequent first)
    const sortedSetCodes = Array.from(setCodeCounts.entries())
        .sort((a, b) => b[1] - a[1]);
    
    console.log(`📊 Found ${sortedSetCodes.length} unique set codes`);
    
    // Show all set codes with their counts
    console.log('\n📝 ALL SET CODES FOR MANUAL TRANSLATION:');
    console.log('=' .repeat(50));
    
    sortedSetCodes.forEach(([setCode, count]) => {
        const examples = setCodeExamples.get(setCode);
        console.log(`'${setCode}': 'NEEDS_TRANSLATION', // ${count} files (e.g., ${examples.join(', ')})`);
    });
    
    // Also show a simple list for easy copying
    console.log('\n📋 SIMPLE LIST FOR COPYING:');
    console.log('=' .repeat(50));
    
    sortedSetCodes.forEach(([setCode, count]) => {
        console.log(setCode);
    });
    
    // Show summary
    console.log('\n📊 SUMMARY:');
    console.log(`Total unique set codes: ${sortedSetCodes.length}`);
    console.log(`Total image files: ${imageFiles.length}`);
    
    const totalFiles = sortedSetCodes.reduce((sum, [_, count]) => sum + count, 0);
    console.log(`Files accounted for: ${totalFiles}`);
    
    if (totalFiles !== imageFiles.length) {
        console.log(`⚠️  Warning: ${imageFiles.length - totalFiles} files could not be parsed`);
    }
}

getUnmappedSetCodes().catch(error => {
    console.error('❌ Extraction failed:', error);
    process.exit(1);
});
