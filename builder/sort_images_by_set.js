const fs = require('fs');
const path = require('path');

/**
 * Script to automatically sort all image files in the scraped_images folder
 * into sub-folders based on their set codes
 */

// Configuration
const SCRAPED_IMAGES_DIR = path.join(__dirname, 'scraped_images');
const OUTPUT_BASE_DIR = path.join(__dirname, 'sorted_images');

// Set code patterns - common UVS set codes
const SET_CODE_PATTERNS = [
    // Modern sets (2020+)
    'tmnt01', 'tmnt02', 'tmnt03', 'tmnt04', 'tmnt05', 'tmnt06', 'tmnt07', 'tmnt08',
    'mha01', 'mha02', 'mha03', 'mha04', 'mha05', 'mha06', 'mha07', 'mha08',
    'yyh01', 'yyh02', 'yyh03', 'yyh04', 'yyh05', 'yyh06', 'yyh07', 'yyh08',
    'yyhdt', 'yyhdt2', 'yyhdt3', 'yyhdt4', 'yyhdt5', 'yyhdt6', 'yyhdt7', 'yyhdt8',
    'rot01', 'rot02', 'rot03', 'rot04', 'rot05', 'rot06', 'rot07', 'rot08',
    'tov01', 'tov02', 'tov03', 'tov04', 'tov05', 'tov06', 'tov07', 'tov08',
    'platinum01', 'platinum02', 'platinum03', 'platinum04', 'platinum05', 'platinum06',
    
    // Legacy sets (pre-2020)
    '4pointpromo', 'legacypromo', 'ryuvsakuma',
    'streetfighter', 'darkpath', 'domination', 'warriorsdream', 'fightfor',
    'deadlyground', 'cuttingedge', 'flamesoffame', 'kingoffighters',
    'darkstalkers', 'realmofmidnight', 'flashofblades', 'snk', 'megaman',
    'battleforpower', 'highercalibur', 'soulcalibur3'
];

/**
 * Extract set code from filename
 * @param {string} filename - The filename to parse
 * @returns {string|null} - The extracted set code or null if not found
 */
function extractSetCode(filename) {
    // Remove file extension
    const nameWithoutExt = path.parse(filename).name;
    
    // Try to match known set codes first
    for (const pattern of SET_CODE_PATTERNS) {
        if (nameWithoutExt.includes(pattern)) {
            return pattern;
        }
    }
    
    // Try to extract set code from common patterns
    // Pattern: number_setcode_number (e.g., 001_tmnt01_001)
    const setCodeMatch = nameWithoutExt.match(/(\d+_)?([a-zA-Z0-9]+)(_\d+)?/);
    if (setCodeMatch && setCodeMatch[2]) {
        const potentialSetCode = setCodeMatch[2];
        // Validate it looks like a set code (contains letters and possibly numbers)
        if (/[a-zA-Z]/.test(potentialSetCode) && potentialSetCode.length >= 3) {
            return potentialSetCode;
        }
    }
    
    // Pattern: setcode_number (e.g., tmnt01_001)
    const directMatch = nameWithoutExt.match(/^([a-zA-Z0-9]+)_\d+/);
    if (directMatch && directMatch[1]) {
        const potentialSetCode = directMatch[1];
        if (/[a-zA-Z]/.test(potentialSetCode) && potentialSetCode.length >= 3) {
            return potentialSetCode;
        }
    }
    
    // Pattern: number_setcode (e.g., 001_tmnt01)
    const reverseMatch = nameWithoutExt.match(/\d+_([a-zA-Z0-9]+)$/);
    if (reverseMatch && reverseMatch[1]) {
        const potentialSetCode = reverseMatch[1];
        if (/[a-zA-Z]/.test(potentialSetCode) && potentialSetCode.length >= 3) {
            return potentialSetCode;
        }
    }
    
    return null;
}

/**
 * Create directory if it doesn't exist
 * @param {string} dirPath - Directory path to create
 */
function ensureDirectoryExists(dirPath) {
    if (!fs.existsSync(dirPath)) {
        fs.mkdirSync(dirPath, { recursive: true });
        console.log(`Created directory: ${dirPath}`);
    }
}

/**
 * Move file to destination directory
 * @param {string} sourcePath - Source file path
 * @param {string} destPath - Destination file path
 */
function moveFile(sourcePath, destPath) {
    try {
        fs.renameSync(sourcePath, destPath);
        return true;
    } catch (error) {
        console.error(`Error moving file ${sourcePath}:`, error.message);
        return false;
    }
}

/**
 * Main function to sort images by set code
 */
async function sortImagesBySet() {
    console.log('Starting image sorting process...');
    console.log(`Source directory: ${SCRAPED_IMAGES_DIR}`);
    console.log(`Output directory: ${OUTPUT_BASE_DIR}`);
    
    // Ensure output directory exists
    ensureDirectoryExists(OUTPUT_BASE_DIR);
    
    // Check if source directory exists
    if (!fs.existsSync(SCRAPED_IMAGES_DIR)) {
        console.error(`Source directory does not exist: ${SCRAPED_IMAGES_DIR}`);
        return;
    }
    
    // Get all files in the scraped_images directory
    const files = fs.readdirSync(SCRAPED_IMAGES_DIR);
    const imageFiles = files.filter(file => 
        /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(file)
    );
    
    console.log(`Found ${imageFiles.length} image files to process`);
    
    // Statistics
    let processedCount = 0;
    let movedCount = 0;
    let errorCount = 0;
    let unknownSetCount = 0;
    const setStats = {};
    const unknownFiles = [];
    
    // Process each image file
    for (const filename of imageFiles) {
        processedCount++;
        
        if (processedCount % 100 === 0) {
            console.log(`Processed ${processedCount}/${imageFiles.length} files...`);
        }
        
        const sourcePath = path.join(SCRAPED_IMAGES_DIR, filename);
        const setCode = extractSetCode(filename);
        
        if (!setCode) {
            unknownSetCount++;
            unknownFiles.push(filename);
            continue;
        }
        
        // Create set directory
        const setDir = path.join(OUTPUT_BASE_DIR, setCode);
        ensureDirectoryExists(setDir);
        
        // Move file to set directory
        const destPath = path.join(setDir, filename);
        
        if (moveFile(sourcePath, destPath)) {
            movedCount++;
            setStats[setCode] = (setStats[setCode] || 0) + 1;
        } else {
            errorCount++;
        }
    }
    
    // Print results
    console.log('\n=== SORTING COMPLETE ===');
    console.log(`Total files processed: ${processedCount}`);
    console.log(`Files successfully moved: ${movedCount}`);
    console.log(`Files with unknown set codes: ${unknownSetCount}`);
    console.log(`Errors encountered: ${errorCount}`);
    
    if (Object.keys(setStats).length > 0) {
        console.log('\n=== SET STATISTICS ===');
        const sortedSets = Object.entries(setStats)
            .sort(([,a], [,b]) => b - a);
        
        for (const [setCode, count] of sortedSets) {
            console.log(`${setCode}: ${count} files`);
        }
    }
    
    if (unknownFiles.length > 0) {
        console.log('\n=== UNKNOWN SET CODES ===');
        console.log('Files that could not be categorized:');
        unknownFiles.slice(0, 20).forEach(file => console.log(`  ${file}`));
        if (unknownFiles.length > 20) {
            console.log(`  ... and ${unknownFiles.length - 20} more`);
        }
        
        // Save unknown files to a log
        const unknownLogPath = path.join(OUTPUT_BASE_DIR, 'unknown_files.txt');
        fs.writeFileSync(unknownLogPath, unknownFiles.join('\n'));
        console.log(`\nUnknown files saved to: ${unknownLogPath}`);
    }
    
    // Save detailed statistics
    const statsPath = path.join(OUTPUT_BASE_DIR, 'sorting_statistics.json');
    const stats = {
        timestamp: new Date().toISOString(),
        totalProcessed: processedCount,
        totalMoved: movedCount,
        totalErrors: errorCount,
        totalUnknown: unknownSetCount,
        setStatistics: setStats,
        unknownFiles: unknownFiles
    };
    
    fs.writeFileSync(statsPath, JSON.stringify(stats, null, 2));
    console.log(`\nDetailed statistics saved to: ${statsPath}`);
}

/**
 * Dry run mode - shows what would be done without actually moving files
 */
async function dryRun() {
    console.log('=== DRY RUN MODE ===');
    console.log('This will show what would be done without actually moving files');
    
    if (!fs.existsSync(SCRAPED_IMAGES_DIR)) {
        console.error(`Source directory does not exist: ${SCRAPED_IMAGES_DIR}`);
        return;
    }
    
    const files = fs.readdirSync(SCRAPED_IMAGES_DIR);
    const imageFiles = files.filter(file => 
        /\.(jpg|jpeg|png|gif|bmp|webp)$/i.test(file)
    );
    
    console.log(`Found ${imageFiles.length} image files to analyze`);
    
    const setStats = {};
    const unknownFiles = [];
    
    // Analyze files without moving them
    for (const filename of imageFiles) {
        const setCode = extractSetCode(filename);
        
        if (!setCode) {
            unknownFiles.push(filename);
        } else {
            setStats[setCode] = (setStats[setCode] || 0) + 1;
        }
    }
    
    console.log('\n=== ANALYSIS RESULTS ===');
    console.log(`Files that would be categorized: ${imageFiles.length - unknownFiles.length}`);
    console.log(`Files with unknown set codes: ${unknownFiles.length}`);
    
    if (Object.keys(setStats).length > 0) {
        console.log('\n=== SET BREAKDOWN ===');
        const sortedSets = Object.entries(setStats)
            .sort(([,a], [,b]) => b - a);
        
        for (const [setCode, count] of sortedSets) {
            console.log(`${setCode}: ${count} files`);
        }
    }
    
    if (unknownFiles.length > 0) {
        console.log('\n=== UNKNOWN SET CODES (first 20) ===');
        unknownFiles.slice(0, 20).forEach(file => console.log(`  ${file}`));
        if (unknownFiles.length > 20) {
            console.log(`  ... and ${unknownFiles.length - 20} more`);
        }
    }
}

// Main execution
if (require.main === module) {
    const args = process.argv.slice(2);
    
    if (args.includes('--dry-run') || args.includes('-d')) {
        dryRun();
    } else if (args.includes('--help') || args.includes('-h')) {
        console.log(`
Usage: node sort_images_by_set.js [options]

Options:
  --dry-run, -d    Show what would be done without moving files
  --help, -h       Show this help message

Examples:
  node sort_images_by_set.js              # Sort and move all files
  node sort_images_by_set.js --dry-run   # Analyze files without moving them
        `);
    } else {
        sortImagesBySet();
    }
}

module.exports = {
    sortImagesBySet,
    dryRun,
    extractSetCode
};








