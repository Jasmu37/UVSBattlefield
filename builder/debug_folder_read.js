const fs = require('fs');
const path = require('path');

console.log('=== Debug Script: Reading scraped_images folder ===');
console.log('Current working directory:', process.cwd());

const scrapedImagesPath = path.join(__dirname, 'scraped_images');
console.log('Target folder path:', scrapedImagesPath);

try {
    // Check if folder exists
    if (!fs.existsSync(scrapedImagesPath)) {
        console.error('ERROR: scraped_images folder does not exist!');
        process.exit(1);
    }
    
    console.log('✓ scraped_images folder exists');
    
    // Read directory contents
    console.log('\nReading folder contents...');
    const files = fs.readdirSync(scrapedImagesPath);
    
    console.log(`✓ Successfully read folder contents`);
    console.log(`Total files found: ${files.length}`);
    
    // Show first 10 files as a sample
    console.log('\nFirst 10 files:');
    files.slice(0, 10).forEach((file, index) => {
        console.log(`  ${index + 1}. ${file}`);
    });
    
    if (files.length > 10) {
        console.log(`  ... and ${files.length - 10} more files`);
    }
    
    // Check for any files with spaces or special characters
    const filesWithSpaces = files.filter(file => file.includes(' '));
    if (filesWithSpaces.length > 0) {
        console.log(`\n⚠️  Found ${filesWithSpaces.length} files with spaces in names:`);
        filesWithSpaces.slice(0, 5).forEach(file => {
            console.log(`  - ${file}`);
        });
        if (filesWithSpaces.length > 5) {
            console.log(`  ... and ${filesWithSpaces.length - 5} more`);
        }
    } else {
        console.log('\n✓ No files with spaces found');
    }
    
    console.log('\n=== Debug complete ===');
    
} catch (error) {
    console.error('ERROR reading folder:', error.message);
    console.error('Full error:', error);
    process.exit(1);
}
