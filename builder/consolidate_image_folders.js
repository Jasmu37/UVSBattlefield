const fs = require('fs');
const path = require('path');

console.log('🔄 CONSOLIDATING IMAGE FOLDERS INTO MASTER COLLECTION');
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

// Function to copy directory recursively
function copyDirectoryRecursively(sourceDir, destDir) {
    if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
    }
    
    const items = fs.readdirSync(sourceDir);
    
    for (const item of items) {
        const sourcePath = path.join(sourceDir, item);
        const destPath = path.join(destDir, item);
        
        if (fs.statSync(sourcePath).isDirectory()) {
            copyDirectoryRecursively(sourcePath, destPath);
        } else {
            copyFileSafely(sourcePath, destPath);
        }
    }
}

// Function to process a single folder
function processFolder(combinedFolderPath, scrapedFolderPath, folderName) {
    const combinedFiles = getImageFiles(combinedFolderPath);
    
    if (combinedFiles.length === 0) {
        return {
            folderName: folderName,
            action: 'skipped',
            reason: 'No image files found',
            filesProcessed: 0,
            filesCopied: 0,
            filesSkipped: 0,
            errors: []
        };
    }
    
    // Check if destination folder exists
    const destFolderExists = fs.existsSync(scrapedFolderPath);
    
    if (!destFolderExists) {
        // Copy entire folder
        console.log(`   📁 Creating new folder and copying ${combinedFiles.length} files...`);
        
        let filesCopied = 0;
        let errors = [];
        
        // Create destination folder
        fs.mkdirSync(scrapedFolderPath, { recursive: true });
        
        // Copy all files
        for (const filename of combinedFiles) {
            const sourcePath = path.join(combinedFolderPath, filename);
            const destPath = path.join(scrapedFolderPath, filename);
            
            if (copyFileSafely(sourcePath, destPath)) {
                filesCopied++;
            } else {
                errors.push(`Failed to copy ${filename}`);
            }
        }
        
        return {
            folderName: folderName,
            action: 'new_folder',
            reason: 'Created new folder',
            filesProcessed: combinedFiles.length,
            filesCopied: filesCopied,
            filesSkipped: combinedFiles.length - filesCopied,
            errors: errors
        };
    } else {
        // Folder exists, copy only unique files
        const scrapedFiles = getImageFiles(scrapedFolderPath);
        const scrapedFileSet = new Set(scrapedFiles);
        const uniqueFiles = combinedFiles.filter(file => !scrapedFileSet.has(file));
        
        console.log(`   🔄 Found ${uniqueFiles.length} unique files out of ${combinedFiles.length} total...`);
        
        if (uniqueFiles.length === 0) {
            return {
                folderName: folderName,
                action: 'skipped',
                reason: 'No unique files to copy',
                filesProcessed: combinedFiles.length,
                filesCopied: 0,
                filesSkipped: combinedFiles.length,
                errors: []
            };
        }
        
        let filesCopied = 0;
        let errors = [];
        
        // Copy unique files
        for (const filename of uniqueFiles) {
            const sourcePath = path.join(combinedFolderPath, filename);
            const destPath = path.join(scrapedFolderPath, filename);
            
            if (copyFileSafely(sourcePath, destPath)) {
                filesCopied++;
            } else {
                errors.push(`Failed to copy ${filename}`);
            }
        }
        
        return {
            folderName: folderName,
            action: 'merged',
            reason: 'Added unique files to existing folder',
            filesProcessed: combinedFiles.length,
            filesCopied: filesCopied,
            filesSkipped: combinedFiles.length - filesCopied,
            errors: errors
        };
    }
}

// Main function to consolidate folders
async function consolidateImageFolders() {
    try {
        console.log('📁 Reading folder structures...');
        
        // Get paths
        const combinedImagesPath = path.join(__dirname, 'combined_images');
        const scrapedImagesPath = path.join(__dirname, 'scraped_images');
        
        // Check if source folder exists
        if (!fs.existsSync(combinedImagesPath)) {
            console.log('❌ combined_images folder does not exist!');
            return;
        }
        
        // Get subfolders from combined_images
        const combinedSubfolders = getSubfolders(combinedImagesPath);
        
        console.log(`📊 Found ${combinedSubfolders.length} subfolders in combined_images`);
        
        if (combinedSubfolders.length === 0) {
            console.log('❌ No subfolders found in combined_images. Nothing to consolidate.');
            return;
        }
        
        // Process each subfolder
        console.log('\n🔄 Processing subfolders...');
        
        const results = {
            totalFolders: combinedSubfolders.length,
            processedFolders: 0,
            newFolders: 0,
            mergedFolders: 0,
            skippedFolders: 0,
            totalFilesProcessed: 0,
            totalFilesCopied: 0,
            totalFilesSkipped: 0,
            totalErrors: 0,
            folderResults: [],
            analysisDate: new Date().toISOString()
        };
        
        for (let i = 0; i < combinedSubfolders.length; i++) {
            const folderName = combinedSubfolders[i];
            
            console.log(`\n📂 Processing: ${folderName} (${i + 1}/${combinedSubfolders.length})`);
            
            const combinedFolderPath = path.join(combinedImagesPath, folderName);
            const scrapedFolderPath = path.join(scrapedImagesPath, folderName);
            
            const folderResult = processFolder(combinedFolderPath, scrapedFolderPath, folderName);
            
            results.processedFolders++;
            results.totalFilesProcessed += folderResult.filesProcessed;
            results.totalFilesCopied += folderResult.filesCopied;
            results.totalFilesSkipped += folderResult.filesSkipped;
            results.totalErrors += folderResult.errors.length;
            results.folderResults.push(folderResult);
            
            // Update counters based on action
            if (folderResult.action === 'new_folder') {
                results.newFolders++;
            } else if (folderResult.action === 'merged') {
                results.mergedFolders++;
            } else {
                results.skippedFolders++;
            }
            
            console.log(`   ✅ ${folderResult.action.toUpperCase()}: ${folderResult.filesCopied} files copied, ${folderResult.filesSkipped} skipped`);
            
            if (folderResult.errors.length > 0) {
                console.log(`   ❌ Errors: ${folderResult.errors.length}`);
            }
        }
        
        // Print summary
        console.log('\n🎉 CONSOLIDATION COMPLETE!');
        console.log('=' .repeat(60));
        console.log(`📊 Total folders processed: ${results.processedFolders}`);
        console.log(`📁 New folders created: ${results.newFolders}`);
        console.log(`🔄 Existing folders merged: ${results.mergedFolders}`);
        console.log(`⏭️  Folders skipped: ${results.skippedFolders}`);
        console.log(`📄 Total files processed: ${results.totalFilesProcessed}`);
        console.log(`✅ Total files copied: ${results.totalFilesCopied}`);
        console.log(`⏭️  Total files skipped: ${results.totalFilesSkipped}`);
        console.log(`❌ Total errors: ${results.totalErrors}`);
        
        // Show detailed results by action type
        const newFolders = results.folderResults.filter(f => f.action === 'new_folder');
        const mergedFolders = results.folderResults.filter(f => f.action === 'merged');
        const skippedFolders = results.folderResults.filter(f => f.action === 'skipped');
        
        if (newFolders.length > 0) {
            console.log('\n📁 NEW FOLDERS CREATED:');
            console.log('=' .repeat(40));
            
            newFolders.forEach((folder, index) => {
                console.log(`${index + 1}. ${folder.folderName} (${folder.filesCopied} files)`);
            });
        }
        
        if (mergedFolders.length > 0) {
            console.log('\n🔄 FOLDERS MERGED:');
            console.log('=' .repeat(40));
            
            mergedFolders.slice(0, 10).forEach((folder, index) => {
                console.log(`${index + 1}. ${folder.folderName} (+${folder.filesCopied} files)`);
            });
            
            if (mergedFolders.length > 10) {
                console.log(`\n   ... and ${mergedFolders.length - 10} more merged folders`);
            }
        }
        
        if (skippedFolders.length > 0) {
            console.log('\n⏭️  FOLDERS SKIPPED:');
            console.log('=' .repeat(40));
            
            skippedFolders.forEach((folder, index) => {
                console.log(`${index + 1}. ${folder.folderName} - ${folder.reason}`);
            });
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        fs.writeFileSync('consolidation_results.json', JSON.stringify(results, null, 2));
        console.log('💾 Results saved to: consolidation_results.json');
        
        // Create a summary report
        const summaryReport = {
            summary: {
                totalFolders: results.totalFolders,
                processedFolders: results.processedFolders,
                newFolders: results.newFolders,
                mergedFolders: results.mergedFolders,
                skippedFolders: results.skippedFolders,
                totalFilesProcessed: results.totalFilesProcessed,
                totalFilesCopied: results.totalFilesCopied,
                totalFilesSkipped: results.totalFilesSkipped,
                totalErrors: results.totalErrors,
                successRate: results.totalFolders > 0 ? 
                    ((results.processedFolders / results.totalFolders) * 100).toFixed(1) + '%' : '0%'
            },
            newFolders: newFolders.map(f => ({ folderName: f.folderName, filesCopied: f.filesCopied })),
            mergedFolders: mergedFolders.map(f => ({ folderName: f.folderName, filesCopied: f.filesCopied })),
            skippedFolders: skippedFolders.map(f => ({ folderName: f.folderName, reason: f.reason }))
        };
        
        fs.writeFileSync('consolidation_summary.json', JSON.stringify(summaryReport, null, 2));
        console.log('💾 Summary saved to: consolidation_summary.json');
        
        console.log('\n🎉 Consolidation complete! Your scraped_images folder now contains the master collection.');
        
    } catch (error) {
        console.error('❌ Error during consolidation:', error);
        process.exit(1);
    }
}

// Run the consolidation
consolidateImageFolders().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
