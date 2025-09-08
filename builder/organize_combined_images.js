const fs = require('fs');
const path = require('path');

console.log('📁 ORGANIZING COMBINED_IMAGES BY SET');
console.log('=' .repeat(50));

// Function to parse filename and extract set code
function parseFilename(filename) {
    const nameWithoutExt = filename.replace(/\.(jpg|png|jpeg)$/i, '');
    
    // Multiple parsing strategies for different filename formats
    
    // Strategy 1: {set}_{number}.jpg (e.g., tmnt01_001.jpg)
    let match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[1],
            cardNumber: match[2],
            cardName: null,
            parsingMethod: 'set_number'
        };
    }
    
    // Strategy 2: {name}_{set}_{number}.jpg (e.g., ryu_streetfighter_001.jpg)
    match = nameWithoutExt.match(/^(.+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[2],
            cardNumber: match[3],
            cardName: match[1].replace(/_/g, ' '),
            parsingMethod: 'name_set_number'
        };
    }
    
    // Strategy 3: {set}_{name}_{number}.jpg (e.g., streetfighter_ryu_001.jpg)
    match = nameWithoutExt.match(/^([a-zA-Z0-9]+)_(.+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[1],
            cardNumber: match[3],
            cardName: match[2].replace(/_/g, ' '),
            parsingMethod: 'set_name_number'
        };
    }
    
    // Strategy 4: {binary}_{set}_{number}.jpg (e.g., 1010_streetfighter_001.jpg)
    match = nameWithoutExt.match(/^([01]+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            setCode: match[2],
            cardNumber: match[3],
            cardName: null,
            parsingMethod: 'binary_set_number'
        };
    }
    
    // Strategy 5: Just look for any number at the end
    match = nameWithoutExt.match(/^(.+?)(\d+)$/);
    if (match) {
        const prefix = match[1].replace(/_/g, ' ').trim();
        return {
            setCode: null,
            cardNumber: match[2],
            cardName: prefix,
            parsingMethod: 'name_number'
        };
    }
    
    return null;
}

// Function to create directory if it doesn't exist
function ensureDirectoryExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        return true; // Created new directory
    }
    return false; // Directory already existed
}

// Main function to organize images
async function organizeCombinedImages() {
    try {
        console.log('📁 Reading combined_images folder...');
        
        // Read combined_images folder
        const combinedImagesPath = path.join(__dirname, 'combined_images');
        const imageFiles = fs.readdirSync(combinedImagesPath)
            .filter(file => /\.(jpg|png|jpeg)$/i.test(file));
        
        console.log(`📊 Found ${imageFiles.length} image files`);
        
        if (imageFiles.length === 0) {
            console.log('❌ No image files found in combined_images folder');
            return;
        }
        
        // Process each file
        console.log('\n🔄 Processing files...');
        
        const results = {
            totalFiles: imageFiles.length,
            successfullyParsed: 0,
            parsingErrors: 0,
            organizedFiles: 0,
            setFolders: new Set(),
            parsingErrors: [],
            analysisDate: new Date().toISOString()
        };
        
        for (let i = 0; i < imageFiles.length; i++) {
            const filename = imageFiles[i];
            
            if (i % 500 === 0) {
                console.log(`  Processing ${i + 1}/${imageFiles.length} files...`);
            }
            
            // Parse filename
            const parsed = parseFilename(filename);
            
            if (!parsed) {
                results.parsingErrors++;
                results.parsingErrors.push({
                    filename: filename,
                    reason: 'Could not parse filename format'
                });
                continue;
            }
            
            results.successfullyParsed++;
            
            // If we have a set code, organize the file
            if (parsed.setCode) {
                const setFolderName = parsed.setCode.toLowerCase();
                const setFolderPath = path.join(combinedImagesPath, setFolderName);
                
                // Create set folder if it doesn't exist
                const isNewFolder = ensureDirectoryExists(setFolderPath);
                if (isNewFolder) {
                    results.setFolders.add(setFolderName);
                }
                
                // Move file to set folder
                const sourcePath = path.join(combinedImagesPath, filename);
                const destPath = path.join(setFolderPath, filename);
                
                try {
                    fs.renameSync(sourcePath, destPath);
                    results.organizedFiles++;
                } catch (error) {
                    console.error(`❌ Error moving ${filename}:`, error.message);
                    results.parsingErrors.push({
                        filename: filename,
                        reason: `Error moving file: ${error.message}`
                    });
                }
            } else {
                // No set code found, leave in root folder
                results.parsingErrors.push({
                    filename: filename,
                    reason: 'No set code identified'
                });
            }
        }
        
        // Print summary
        console.log('\n🎉 ORGANIZATION COMPLETE!');
        console.log('=' .repeat(50));
        console.log(`📊 Total files processed: ${results.totalFiles}`);
        console.log(`✅ Successfully parsed: ${results.successfullyParsed}`);
        console.log(`📁 Set folders created: ${results.setFolders.size}`);
        console.log(`🔄 Files organized: ${results.organizedFiles}`);
        console.log(`❌ Parsing errors: ${results.parsingErrors.length}`);
        
        // Show set folders created
        if (results.setFolders.size > 0) {
            console.log('\n📁 SET FOLDERS CREATED:');
            console.log('=' .repeat(30));
            
            const sortedSetFolders = Array.from(results.setFolders).sort();
            sortedSetFolders.forEach((setFolder, index) => {
                console.log(`${(index + 1).toString().padStart(3)}. ${setFolder}`);
            });
        }
        
        // Show some parsing errors
        if (results.parsingErrors.length > 0) {
            console.log('\n❌ SAMPLE PARSING ERRORS:');
            console.log('=' .repeat(30));
            
            results.parsingErrors.slice(0, 10).forEach((error, index) => {
                console.log(`${index + 1}. ${error.filename} - ${error.reason}`);
            });
            
            if (results.parsingErrors.length > 10) {
                console.log(`\n   ... and ${results.parsingErrors.length - 10} more errors`);
            }
        }
        
        // Save detailed results
        console.log('\n💾 Saving detailed results...');
        const resultsData = {
            summary: {
                totalFiles: results.totalFiles,
                successfullyParsed: results.successfullyParsed,
                organizedFiles: results.organizedFiles,
                setFoldersCreated: results.setFolders.size,
                parsingErrors: results.parsingErrors.length,
                successRate: ((results.organizedFiles / results.totalFiles) * 100).toFixed(1) + '%'
            },
            setFolders: Array.from(results.setFolders).sort(),
            parsingErrors: results.parsingErrors,
            analysisDate: results.analysisDate
        };
        
        fs.writeFileSync('combined_images_organization.json', JSON.stringify(resultsData, null, 2));
        console.log('💾 Results saved to: combined_images_organization.json');
        
        // Create a summary report
        const summaryReport = {
            summary: {
                totalFiles: results.totalFiles,
                organizedFiles: results.organizedFiles,
                setFolders: results.setFolders.size,
                successRate: ((results.organizedFiles / results.totalFiles) * 100).toFixed(1) + '%'
            },
            setFolders: Array.from(results.setFolders).sort()
        };
        
        fs.writeFileSync('combined_images_summary.json', JSON.stringify(summaryReport, null, 2));
        console.log('💾 Summary saved to: combined_images_summary.json');
        
        console.log('\n🎉 Organization complete! Your combined_images folder is now organized by set.');
        
    } catch (error) {
        console.error('❌ Error during organization:', error);
        process.exit(1);
    }
}

// Run the organization
organizeCombinedImages().catch(error => {
    console.error('❌ Script failed:', error);
    process.exit(1);
});
