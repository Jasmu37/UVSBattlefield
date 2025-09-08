const fs = require('fs');
const path = require('path');

console.log('🔄 STAGE 1: MERGING EXACT FOLDER MATCHES');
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

// Function to copy file safely
function copyFileSafely(sourcePath, destPath) {
    try {
        fs.copyFileSync(sourcePath, destPath);
        return true;
    } catch (error) {
        console.error(`❌ Error copying ${path.basename(sourcePath)}:`, error.message);
        return false;
    }
}

// Main function to merge exact matches
async function mergeExactMatches() {
    try {
        console.log('📁 Reading folder structures...');
        
        // Get paths
        const combinedImagesPath = path.join(__dirname, 'combined_images');
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        
        // Get subfolders from both directories
        const combinedSubfolders = getSubfolders(combinedImagesPath);
        const scrapedSubfolders = getSubfolders(scrapedImagesPath);
        
        console.log(`📊 Found ${combinedSubfolders.length} subfolders in combined_images`);
        console.log(`📊 Found ${scrapedSubfolders.length} subfolders in scraped_images`);
        
        // Find exact matches
        const exactMatches = combinedSubfolders.filter(folder => 
            scrapedSubfolders.includes(folder)
        );
        
        console.log(`🎯 Found ${exactMatches.length} exact folder matches`);
        
        if (exactMatches.length === 0) {
            console.log('❌ No exact folder matches found. Nothing to merge.');
            return;
        }
        
        // Show the exact matches
        console.log('\n📁 EXACT FOLDER MATCHES:');
        console.log('=' .repeat(30));
        exactMatches.sort().forEach((match, index) => {
            console.log(`${(index + 1).toString().padStart(3)}. ${match}`);
        });
        
        // Process each exact match
        console.log('\n🔄 Processing exact matches...');
        
        const results = {
            totalExactMatches: exactMatches.length,
            processedFolders: 0,
            totalFilesCopied: 0,
            totalFilesSkipped: 0,
            errors: [],
            folderDetails: [],
            analysisDate: new Date().toISOString()
        };
        
        for (let i = 0; i < exactMatches.length; i++) {
            const folderName = exactMatches[i];
            
            console.log(`\n📂 Processing: ${folderName} (${i + 1}/${exactMatches.length})`);
            
            const combinedFolderPath = path.join(combinedImagesPath, folderName);
            const scrapedFolderPath = path.join(scrapedImagesPath, folderName);
            
            // Get files from both folders
            const combinedFiles = getImageFiles(combinedFolderPath);
            const scrapedFiles = getImageFiles(scrapedFolderPath);
            
            console.log(`   Combined: ${combinedFiles.length} files`);
            console.log(`   Scraped: ${scrapedFiles.length} files`);
            
            // Find unique files (in combined but not in scraped)
            const scrapedFileSet = new Set(scrapedFiles);
            const uniqueFiles = combinedFiles.filter(file => !scrapedFileSet.has(file));
            
            console.log(`   Unique files to copy: ${uniqueFiles.length}`);
            
            const folderResult = {
                folderName: folderName,
                combinedFiles: combinedFiles.length,
                scrapedFiles: scrapedFiles.length,
                uniqueFiles: uniqueFiles.length,
                filesCopied: 0,
                filesSkipped: 0,
                errors: []
            };
            
            // Copy unique files
            for (const filename of uniqueFiles) {
                const sourcePath = path.join(combinedFolderPath, filename);
                const destPath = path.join(scrapedFolderPath, filename);
                
                if (copyFileSafely(sourcePath, destPath)) {
                    folderResult.filesCopied++;
                    results.totalFilesCopied++;
                } else {
                    folderResult.filesSkipped++;
                    results.totalFilesSkipped++;
                    folderResult.errors.push(`Failed to copy ${filename}`);
                }
            }
            
            results.processedFolders++;
            results.folderDetails.push(folderResult);
            
            console.log(`   ✅ Copied: ${folderResult.filesCopied}, Skipped: ${folderResult.filesSkipped}`);
        }
        
        // Print summary
        console.log('\n🎉 STAGE 1 MERGE COMPLETE!');
        console.log('=' .repeat(50));
        console.log(`📊 Total exact matches processed: ${results.totalExactMatches}`);
        console.log(`📁 Folders processed: ${results.processedFolders}`);
        console.log(`📄 Total files copied: ${results.totalFilesCopied}`);
        console.log(`⏭️  Total files skipped: ${results.totalFilesSkipped}`);
        
        // Show detailed results for each folder
        if (results.folderDetails.length > 0) {
            console.log('\n📋 DETAILED RESULTS BY FOLDER:');
            console.log('=' .repeat(50));
            
            results.folderDetails.forEach((folder, index) => {
                console.log(`\n${index + 1}. ${folder.folderName}`);
                console.log(`   Combined: ${folder.combinedFiles} files`);
                console.log(`   Scraped: ${folder.scrapedFiles} files`);
                console.log(`   Unique: ${folder.uniqueFiles} files`);
                console.log(`   Copied: ${folder.filesCopied} files`);
                console.log(`   Skipped: ${folder.filesSkipped} files`);
                
                if (folder.errors.length > 0) {
                    console.log(`   Errors: ${folder.errors.length}`);
                }
            });
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        fs.writeFileSync('stage1_merge_results.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: stage1_merge_results.json');
        
        // Create a summary report
        const summaryReport = {
            summary: {
                totalExactMatches: results.totalExactMatches,
                foldersProcessed: results.processedFolders,
                totalFilesCopied: results.totalFilesCopied,
                totalFilesSkipped: results.totalFilesSkipped,
                successRate: results.totalExactMatches > 0 ? 
                    ((results.processedFolders / results.totalExactMatches) * 100).toFixed(1) + '%' : '0%'
            },
            exactMatches: exactMatches.sort(),
            folderResults: results.folderDetails
        };
        
        fs.writeFileSync('stage1_merge_summary.json', JSON.stringify(summaryReport, null, 2));
        console.log('💾 Summary saved to: stage1_merge_summary.json');
        
        console.log('\n🎉 Stage 1 merge complete! Check the JSON files for detailed results.');
        
    } catch (error) {
        console.error('❌ Error during merge:', error);
        process.exit(1);
    }
}

// Run the merge
mergeExactMatches().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
