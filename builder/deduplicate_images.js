const fs = require('fs');
const path = require('path');

console.log('🧹 DEDUPLICATING IMAGES IN SCRAPED_IMAGES');
console.log('=' .repeat(50));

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
    
    return subfolders;
}

// Function to get all image files in a directory
function getImageFiles(dirPath) {
    if (!fs.existsSync(dirPath)) {
        return [];
    }
    
    const items = fs.readdirSync(dirPath);
    return items.filter(item => /\.(jpg|png|jpeg)$/i.test(item));
}

// Function to parse filename and extract unique key (set-code_card-number)
function parseFilenameToKey(filename) {
    const nameWithoutExt = filename.replace(/\.(jpg|png|jpeg)$/i, '');
    
    // Multiple parsing strategies for different filename formats
    
    // Strategy 1: {set}_{number}.jpg (e.g., tmnt01_001.jpg)
    let match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return `${match[1]}_${match[2]}`;
    }
    
    // Strategy 2: {name}_{set}_{number}.jpg (e.g., _Alex__4pointpromo_066.jpg)
    match = nameWithoutExt.match(/^(.+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return `${match[2]}_${match[3]}`;
    }
    
    // Strategy 3: {set}_{name}_{number}.jpg (e.g., streetfighter_ryu_001.jpg)
    match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(.+)_(\d+)$/);
    if (match) {
        return `${match[1]}_${match[3]}`;
    }
    
    // Strategy 4: {binary}_{set}_{number}.jpg (e.g., 1010_streetfighter_001.jpg)
    match = nameWithoutExt.match(/^([01]+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return `${match[2]}_${match[3]}`;
    }
    
    // Strategy 5: Just look for any number at the end
    match = nameWithoutExt.match(/^(.+?)(\d+)$/);
    if (match) {
        // Try to extract set code from the prefix
        const prefix = match[1].replace(/_/g, '').trim();
        if (prefix.length > 0) {
            return `${prefix}_${match[2]}`;
        }
    }
    
    // If we can't parse it, return the original filename as the key
    return nameWithoutExt;
}

// Function to delete file safely
function deleteFileSafely(filePath) {
    try {
        fs.unlinkSync(filePath);
        return true;
    } catch (error) {
        console.error(`❌ Error deleting ${path.basename(filePath)}:`, error.message);
        return false;
    }
}

// Function to process a single folder for duplicates
function processFolderForDuplicates(folderPath, folderName) {
    const imageFiles = getImageFiles(folderPath);
    
    if (imageFiles.length === 0) {
        return {
            folderName: folderName,
            totalFiles: 0,
            uniqueKeys: 0,
            duplicatesFound: 0,
            duplicatesRemoved: 0,
            errors: [],
            duplicateGroups: []
        };
    }
    
    // Group files by their unique key
    const keyGroups = new Map();
    
    imageFiles.forEach(filename => {
        const key = parseFilenameToKey(filename);
        
        if (!keyGroups.has(key)) {
            keyGroups.set(key, []);
        }
        keyGroups.get(key).push(filename);
    });
    
    // Find groups with duplicates (more than 1 file)
    const duplicateGroups = [];
    let totalDuplicatesFound = 0;
    let totalDuplicatesRemoved = 0;
    const errors = [];
    
    for (const [key, files] of keyGroups) {
        if (files.length > 1) {
            duplicateGroups.push({
                key: key,
                files: files,
                count: files.length
            });
            
            totalDuplicatesFound += files.length - 1; // All except the first one are duplicates
            
            // Keep the first file, delete the rest
            const filesToDelete = files.slice(1);
            
            for (const filename of filesToDelete) {
                const filePath = path.join(folderPath, filename);
                if (deleteFileSafely(filePath)) {
                    totalDuplicatesRemoved++;
                } else {
                    errors.push(`Failed to delete ${filename}`);
                }
            }
        }
    }
    
    return {
        folderName: folderName,
        totalFiles: imageFiles.length,
        uniqueKeys: keyGroups.size,
        duplicatesFound: totalDuplicatesFound,
        duplicatesRemoved: totalDuplicatesRemoved,
        errors: errors,
        duplicateGroups: duplicateGroups
    };
}

// Main function to deduplicate images
async function deduplicateImages() {
    try {
        console.log('📁 Reading scraped_images folder structure...');
        
        // Get path to scraped_images
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        
        // Get all subfolders
        const subfolders = getSubfolders(scrapedImagesPath);
        
        console.log(`📊 Found ${subfolders.length} subfolders in scraped_images`);
        
        if (subfolders.length === 0) {
            console.log('❌ No subfolders found in scraped_images. Nothing to deduplicate.');
            return;
        }
        
        // Process each subfolder
        console.log('\n🔄 Processing subfolders for duplicates...');
        
        const results = {
            totalFolders: subfolders.length,
            processedFolders: 0,
            totalFilesProcessed: 0,
            totalUniqueKeys: 0,
            totalDuplicatesFound: 0,
            totalDuplicatesRemoved: 0,
            totalErrors: 0,
            folderResults: [],
            analysisDate: new Date().toISOString()
        };
        
        for (let i = 0; i < subfolders.length; i++) {
            const folderName = subfolders[i];
            
            console.log(`\n📂 Processing: ${folderName} (${i + 1}/${subfolders.length})`);
            
            const folderPath = path.join(scrapedImagesPath, folderName);
            const folderResult = processFolderForDuplicates(folderPath, folderName);
            
            results.processedFolders++;
            results.totalFilesProcessed += folderResult.totalFiles;
            results.totalUniqueKeys += folderResult.uniqueKeys;
            results.totalDuplicatesFound += folderResult.duplicatesFound;
            results.totalDuplicatesRemoved += folderResult.duplicatesRemoved;
            results.totalErrors += folderResult.errors.length;
            results.folderResults.push(folderResult);
            
            console.log(`   Total files: ${folderResult.totalFiles}`);
            console.log(`   Unique keys: ${folderResult.uniqueKeys}`);
            console.log(`   Duplicates found: ${folderResult.duplicatesFound}`);
            console.log(`   Duplicates removed: ${folderResult.duplicatesRemoved}`);
            
            if (folderResult.errors.length > 0) {
                console.log(`   Errors: ${folderResult.errors.length}`);
            }
        }
        
        // Print summary
        console.log('\n🎉 DEDUPLICATION COMPLETE!');
        console.log('=' .repeat(50));
        console.log(`📊 Total folders processed: ${results.processedFolders}`);
        console.log(`📄 Total files processed: ${results.totalFilesProcessed}`);
        console.log(`🔑 Total unique keys: ${results.totalUniqueKeys}`);
        console.log(`🔄 Total duplicates found: ${results.totalDuplicatesFound}`);
        console.log(`🗑️  Total duplicates removed: ${results.totalDuplicatesRemoved}`);
        console.log(`❌ Total errors: ${results.totalErrors}`);
        
        // Show folders with the most duplicates
        const foldersWithDuplicates = results.folderResults
            .filter(folder => folder.duplicatesFound > 0)
            .sort((a, b) => b.duplicatesFound - a.duplicatesFound);
        
        if (foldersWithDuplicates.length > 0) {
            console.log('\n📋 FOLDERS WITH DUPLICATES (Top 10):');
            console.log('=' .repeat(50));
            
            foldersWithDuplicates.slice(0, 10).forEach((folder, index) => {
                console.log(`${index + 1}. ${folder.folderName}`);
                console.log(`   Files: ${folder.totalFiles} → ${folder.totalFiles - folder.duplicatesRemoved} (removed ${folder.duplicatesRemoved})`);
                console.log(`   Unique keys: ${folder.uniqueKeys}`);
                console.log(`   Duplicate groups: ${folder.duplicateGroups.length}`);
            });
            
            if (foldersWithDuplicates.length > 10) {
                console.log(`\n   ... and ${foldersWithDuplicates.length - 10} more folders with duplicates`);
            }
        }
        
        // Show some example duplicate groups
        const allDuplicateGroups = [];
        results.folderResults.forEach(folder => {
            folder.duplicateGroups.forEach(group => {
                allDuplicateGroups.push({
                    folder: folder.folderName,
                    key: group.key,
                    files: group.files,
                    count: group.count
                });
            });
        });
        
        if (allDuplicateGroups.length > 0) {
            console.log('\n🔍 SAMPLE DUPLICATE GROUPS:');
            console.log('=' .repeat(50));
            
            allDuplicateGroups.slice(0, 5).forEach((group, index) => {
                console.log(`\n${index + 1}. ${group.folder}/${group.key} (${group.count} files)`);
                group.files.forEach((file, fileIndex) => {
                    const status = fileIndex === 0 ? '✅ KEPT' : '🗑️  DELETED';
                    console.log(`   ${status}: ${file}`);
                });
            });
            
            if (allDuplicateGroups.length > 5) {
                console.log(`\n   ... and ${allDuplicateGroups.length - 5} more duplicate groups`);
            }
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        fs.writeFileSync('deduplication_results.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: deduplication_results.json');
        
        // Create a summary report
        const summaryReport = {
            summary: {
                totalFolders: results.totalFolders,
                processedFolders: results.processedFolders,
                totalFilesProcessed: results.totalFilesProcessed,
                totalUniqueKeys: results.totalUniqueKeys,
                totalDuplicatesFound: results.totalDuplicatesFound,
                totalDuplicatesRemoved: results.totalDuplicatesRemoved,
                totalErrors: results.totalErrors,
                spaceSaved: results.totalDuplicatesRemoved > 0 ? 'Significant space saved' : 'No duplicates found'
            },
            foldersWithDuplicates: foldersWithDuplicates.map(folder => ({
                folderName: folder.folderName,
                totalFiles: folder.totalFiles,
                uniqueKeys: folder.uniqueKeys,
                duplicatesFound: folder.duplicatesFound,
                duplicatesRemoved: folder.duplicatesRemoved
            })),
            sampleDuplicateGroups: allDuplicateGroups.slice(0, 10)
        };
        
        fs.writeFileSync('deduplication_summary.json', JSON.stringify(summaryReport, null, 2));
        console.log('💾 Summary saved to: deduplication_summary.json');
        
        console.log('\n🎉 Deduplication complete! Your scraped_images folder is now clean.');
        
    } catch (error) {
        console.error('❌ Error during deduplication:', error);
        process.exit(1);
    }
}

// Run the deduplication
deduplicateImages().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
