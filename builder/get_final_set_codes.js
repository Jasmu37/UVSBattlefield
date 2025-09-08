const fs = require('fs');
const path = require('path');

console.log('📋 EXTRACTING FINAL SET CODES FOR TRANSLATION MAP');
console.log('=' .repeat(60));

// Function to get all subfolders in a directory
function getSubfolders(dirPath) {
    if (!fs.existsSync(dirPath)) {
        return [];
    }
    
    const items = fs.readdirSync(dirPath);
    const subfolders = [];
    
    for (const item of items) {
        const itemPath = path.join(dirPath, item);
        if (fs.statSync(itemPath).isDirectory()) {
            subfolders.push(item);
        }
    }
    
    return subfolders.sort(); // Sort alphabetically
}

// Function to get image count in a folder
function getImageCount(folderPath) {
    if (!fs.existsSync(folderPath)) {
        return 0;
    }
    
    const items = fs.readdirSync(folderPath);
    return items.filter(item => /\.(jpg|png|jpeg)$/i.test(item)).length;
}

// Main function to extract set codes
async function extractFinalSetCodes() {
    try {
        console.log('📁 Reading scraped_images folder structure...');
        
        // Get path to scraped_images
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        
        // Get all subfolders
        const subfolders = getSubfolders(scrapedImagesPath);
        
        console.log(`📊 Found ${subfolders.length} set folders in scraped_images`);
        
        if (subfolders.length === 0) {
            console.log('❌ No subfolders found in scraped_images.');
            return;
        }
        
        // Get image counts for each folder
        const setCodesWithCounts = [];
        
        for (const folderName of subfolders) {
            const folderPath = path.join(scrapedImagesPath, folderName);
            const imageCount = getImageCount(folderPath);
            
            setCodesWithCounts.push({
                setCode: folderName,
                imageCount: imageCount
            });
        }
        
        // Sort by image count (descending) for easier prioritization
        setCodesWithCounts.sort((a, b) => b.imageCount - a.imageCount);
        
        // Print the complete list
        console.log('\n📋 COMPLETE LIST OF SET CODES (97 total):');
        console.log('=' .repeat(80));
        console.log('Set Code'.padEnd(25) + 'Image Count'.padStart(12) + 'Database Set Name'.padStart(40));
        console.log('-'.repeat(80));
        
        setCodesWithCounts.forEach((set, index) => {
            console.log(`${(index + 1).toString().padStart(3)}. ${set.setCode.padEnd(25)} ${set.imageCount.toString().padStart(12)} [TO BE FILLED]`);
        });
        
        // Create a clean list for easy copying
        console.log('\n📝 CLEAN SET CODE LIST (for easy copying):');
        console.log('=' .repeat(50));
        
        setCodesWithCounts.forEach((set, index) => {
            console.log(`${set.setCode}`);
        });
        
        // Show summary statistics
        const totalImages = setCodesWithCounts.reduce((sum, set) => sum + set.imageCount, 0);
        const avgImagesPerSet = Math.round(totalImages / setCodesWithCounts.length);
        const maxImages = Math.max(...setCodesWithCounts.map(set => set.imageCount));
        const minImages = Math.min(...setCodesWithCounts.map(set => set.imageCount));
        
        console.log('\n📊 SET CODE STATISTICS:');
        console.log('=' .repeat(50));
        console.log(`📁 Total set folders: ${setCodesWithCounts.length}`);
        console.log(`📄 Total images: ${totalImages}`);
        console.log(`📈 Average images per set: ${avgImagesPerSet}`);
        console.log(`🔝 Most images in a set: ${maxImages}`);
        console.log(`🔻 Least images in a set: ${minImages}`);
        
        // Show sets with most images
        console.log('\n🔝 SETS WITH MOST IMAGES (Top 10):');
        console.log('=' .repeat(50));
        
        setCodesWithCounts.slice(0, 10).forEach((set, index) => {
            console.log(`${index + 1}. ${set.setCode} (${set.imageCount} images)`);
        });
        
        // Show sets with least images
        console.log('\n🔻 SETS WITH LEAST IMAGES:');
        console.log('=' .repeat(50));
        
        const setsWithLeastImages = setCodesWithCounts.filter(set => set.imageCount <= 5);
        setsWithLeastImages.forEach((set, index) => {
            console.log(`${index + 1}. ${set.setCode} (${set.imageCount} images)`);
        });
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        const results = {
            summary: {
                totalSetFolders: setCodesWithCounts.length,
                totalImages: totalImages,
                averageImagesPerSet: avgImagesPerSet,
                maxImagesInSet: maxImages,
                minImagesInSet: minImages
            },
            setCodes: setCodesWithCounts,
            cleanList: setCodesWithCounts.map(set => set.setCode),
            setsWithMostImages: setCodesWithCounts.slice(0, 20),
            setsWithLeastImages: setsWithLeastImages,
            analysisDate: new Date().toISOString()
        };
        
        fs.writeFileSync('final_set_codes.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: final_set_codes.json');
        
        // Create a simple text file with just the set codes
        const cleanListText = setCodesWithCounts.map(set => set.setCode).join('\n');
        fs.writeFileSync('final_set_codes_list.txt', cleanListText);
        console.log('💾 Clean list saved to: final_set_codes_list.txt');
        
        console.log('\n🎉 Set code extraction complete!');
        console.log('\n📋 NEXT STEPS:');
        console.log('1. Review the 97 set codes above');
        console.log('2. Provide the correct database set name for each code');
        console.log('3. I will create the final translation map and update script');
        
    } catch (error) {
        console.error('❌ Error during extraction:', error);
        process.exit(1);
    }
}

// Run the extraction
extractFinalSetCodes().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});

