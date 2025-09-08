const fs = require('fs');
const path = require('path');

console.log('🔍 Analyzing scraped image sets...');

// Function to get all files from scraped_images folder
function getScrapedImages() {
    const scrapedImagesPath = path.join(__dirname, 'scraped_images');
    
    if (!fs.existsSync(scrapedImagesPath)) {
        console.error('❌ scraped_images folder not found');
        return [];
    }
    
    try {
        const files = fs.readdirSync(scrapedImagesPath);
        return files.filter(file => file.endsWith('.jpg') || file.endsWith('.png'));
    } catch (error) {
        console.error('❌ Error reading scraped_images folder:', error);
        return [];
    }
}

// Function to parse set code and number from filename
function parseFilename(filename) {
    // Expected format: {set}_{number}.jpg (e.g., tmnt01_001.jpg)
    const match = filename.match(/^(.+)_(\d+)\.(jpg|png)$/);
    if (match) {
        return {
            setCode: match[1],
            number: parseInt(match[2]),
            filename: filename
        };
    }
    return null;
}

// Function to group files by set
function groupFilesBySet(files) {
    const grouped = {};
    
    files.forEach(filename => {
        const parsed = parseFilename(filename);
        if (parsed) {
            if (!grouped[parsed.setCode]) {
                grouped[parsed.setCode] = [];
            }
            grouped[parsed.setCode].push(parsed);
        }
    });
    
    // Sort each set by number
    Object.keys(grouped).forEach(setCode => {
        grouped[setCode].sort((a, b) => a.number - b.number);
    });
    
    return grouped;
}

// Main analysis function
function analyzeScrapedSets() {
    console.log('📁 Reading scraped images...');
    const scrapedFiles = getScrapedImages();
    console.log(`📊 Found ${scrapedFiles.length} scraped image files`);
    
    if (scrapedFiles.length === 0) {
        console.log('❌ No scraped images found');
        return;
    }
    
    // Group files by set
    const groupedFiles = groupFilesBySet(scrapedFiles);
    console.log(`📂 Grouped into ${Object.keys(groupedFiles).length} sets`);
    
    console.log('\n📋 All set codes found in scraped_images:');
    Object.keys(groupedFiles).sort().forEach(setCode => {
        const fileCount = groupedFiles[setCode].length;
        console.log(`   ${setCode}: ${fileCount} files`);
    });
    
    console.log('\n📊 Summary:');
    console.log(`   Total files: ${scrapedFiles.length}`);
    console.log(`   Unique sets: ${Object.keys(groupedFiles).length}`);
    console.log(`   Average files per set: ${Math.round(scrapedFiles.length / Object.keys(groupedFiles).length)}`);
}

// Run the analysis
analyzeScrapedSets();
