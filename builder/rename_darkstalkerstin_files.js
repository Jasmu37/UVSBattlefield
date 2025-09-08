const fs = require('fs');
const path = require('path');

// Target directory
const DARKSTALKERSTIN_DIR = path.join(__dirname, 'final_images', 'darkstalkerstin');

async function renameDarkstalkerstinFiles() {
    console.log('🔄 Renaming files in darkstalkerstin folder...');
    console.log(`📁 Directory: ${DARKSTALKERSTIN_DIR}`);
    
    try {
        // Get all files in the directory
        const files = fs.readdirSync(DARKSTALKERSTIN_DIR);
        console.log(`📋 Found ${files.length} files`);
        
        let renamedCount = 0;
        let skippedCount = 0;
        
        for (const file of files) {
            // Check if file matches the pattern darkstalkers_X.jpg
            if (file.startsWith('darkstalkers_') && file.endsWith('.jpg')) {
                // Extract the number part
                const numberPart = file.replace('darkstalkers_', '').replace('.jpg', '');
                
                // Create new filename
                const newFileName = `darkstalkerstin_${numberPart}.jpg`;
                
                // Full paths
                const oldPath = path.join(DARKSTALKERSTIN_DIR, file);
                const newPath = path.join(DARKSTALKERSTIN_DIR, newFileName);
                
                // Rename the file
                fs.renameSync(oldPath, newPath);
                
                console.log(`  ✅ ${file} → ${newFileName}`);
                renamedCount++;
            } else {
                console.log(`  ⏭️  Skipped: ${file} (doesn't match pattern)`);
                skippedCount++;
            }
        }
        
        console.log('\n🎉 Renaming completed!');
        console.log(`📈 Summary: ${renamedCount} files renamed, ${skippedCount} files skipped`);
        
    } catch (error) {
        console.error('❌ Error during renaming:', error);
    }
}

// Run the renaming
renameDarkstalkerstinFiles();

