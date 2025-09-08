const fs = require('fs');
const path = require('path');

// Function to analyze filename patterns
function analyzeFilenames() {
    try {
        console.log('🔍 Analyzing filename patterns...');
        
        // Check if combined_images folder exists
        const imagesPath = path.join(__dirname, 'combined_images');
        if (!fs.existsSync(imagesPath)) {
            console.error('❌ combined_images folder not found!');
            return;
        }
        
        // Read all files from combined_images folder
        const files = fs.readdirSync(imagesPath).filter(file => file.endsWith('.jpg'));
        console.log(`📁 Found ${files.length} image files`);
        
        // Analyze first 20 files to understand the pattern
        const sampleFiles = files.slice(0, 20);
        
        console.log('\n📋 Sample filenames:');
        sampleFiles.forEach((file, index) => {
            console.log(`${index + 1}. ${file}`);
        });
        
        // Try to identify common patterns
        console.log('\n🔍 Pattern analysis:');
        
        // Look for common separators
        const separators = ['_', '-', '__', '___'];
        separators.forEach(sep => {
            const filesWithSep = sampleFiles.filter(file => file.includes(sep));
            if (filesWithSep.length > 0) {
                console.log(`Files with "${sep}": ${filesWithSep.length}`);
                if (filesWithSep.length > 0) {
                    console.log(`  Example: ${filesWithSep[0]}`);
                }
            }
        });
        
        // Look for patterns with numbers at the end
        const filesWithNumbers = sampleFiles.filter(file => /\d+\.jpg$/.test(file));
        console.log(`\nFiles ending with numbers: ${filesWithNumbers.length}`);
        if (filesWithNumbers.length > 0) {
            console.log(`  Examples:`);
            filesWithNumbers.slice(0, 5).forEach(file => {
                console.log(`    ${file}`);
            });
        }
        
        // Try to extract card name, set, and number from a few examples
        console.log('\n🔧 Attempting to parse examples:');
        sampleFiles.slice(0, 5).forEach(file => {
            console.log(`\nFile: ${file}`);
            
            // Try different parsing approaches
            const nameWithoutExt = file.replace('.jpg', '');
            
            // Approach 1: Split by underscores and look for patterns
            const parts = nameWithoutExt.split('_');
            console.log(`  Parts: [${parts.join(', ')}]`);
            
            // Approach 2: Look for set codes (usually 3-4 letters followed by numbers)
            const setMatch = nameWithoutExt.match(/([a-z]{3,4}\d+)/i);
            if (setMatch) {
                console.log(`  Set code found: ${setMatch[1]}`);
            }
            
            // Approach 3: Look for card numbers at the end
            const numberMatch = nameWithoutExt.match(/(\d+)$/);
            if (numberMatch) {
                console.log(`  Card number: ${numberMatch[1]}`);
            }
        });
        
    } catch (error) {
        console.error('Error analyzing filenames:', error.message);
    }
}

// Run the analysis
analyzeFilenames();
