const fs = require('fs');
const path = require('path');

// Target directories
const DARKSTALKERS_DIR = path.join(__dirname, 'final_images', 'darkstalkers');
const DARKSTALKERSTIN_DIR = path.join(__dirname, 'final_images', 'darkstalkerstin');

async function fixDarkstalkersFilenames() {
    console.log('🔄 Fixing filenames in both Darkstalkers folders...');
    
    // Fix darkstalkers folder: darkstalkerstin_X.jpg → darkstalkers_X.jpg
    console.log('\n📁 Processing darkstalkers folder...');
    console.log(`   Directory: ${DARKSTALKERS_DIR}`);
    
    try {
        const darkstalkersFiles = fs.readdirSync(DARKSTALKERS_DIR);
        console.log(`   Found ${darkstalkersFiles.length} files`);
        
        let renamedCount1 = 0;
        let skippedCount1 = 0;
        
        for (const file of darkstalkersFiles) {
            // Check if file matches the pattern darkstalkerstin_X.jpg (wrong prefix)
            if (file.startsWith('darkstalkerstin_') && file.endsWith('.jpg')) {
                // Extract the number part
                const numberPart = file.replace('darkstalkerstin_', '').replace('.jpg', '');
                
                // Create new filename with correct prefix
                const newFileName = `darkstalkers_${numberPart}.jpg`;
                
                // Full paths
                const oldPath = path.join(DARKSTALKERS_DIR, file);
                const newPath = path.join(DARKSTALKERS_DIR, newFileName);
                
                // Rename the file
                fs.renameSync(oldPath, newPath);
                
                console.log(`     ✅ ${file} → ${newFileName}`);
                renamedCount1++;
            } else {
                console.log(`     ⏭️  Skipped: ${file} (doesn't need renaming)`);
                skippedCount1++;
            }
        }
        
        console.log(`   📈 darkstalkers folder: ${renamedCount1} renamed, ${skippedCount1} skipped`);
        
    } catch (error) {
        console.error('❌ Error processing darkstalkers folder:', error);
    }
    
    // Fix darkstalkerstin folder: darkstalkers_X.jpg → darkstalkerstin_X.jpg
    console.log('\n📁 Processing darkstalkerstin folder...');
    console.log(`   Directory: ${DARKSTALKERSTIN_DIR}`);
    
    try {
        const darkstalkerstinFiles = fs.readdirSync(DARKSTALKERSTIN_DIR);
        console.log(`   Found ${darkstalkerstinFiles.length} files`);
        
        let renamedCount2 = 0;
        let skippedCount2 = 0;
        
        for (const file of darkstalkerstinFiles) {
            // Check if file matches the pattern darkstalkers_X.jpg (wrong prefix)
            if (file.startsWith('darkstalkers_') && file.endsWith('.jpg')) {
                // Extract the number part
                const numberPart = file.replace('darkstalkers_', '').replace('.jpg', '');
                
                // Create new filename with correct prefix
                const newFileName = `darkstalkerstin_${numberPart}.jpg`;
                
                // Full paths
                const oldPath = path.join(DARKSTALKERSTIN_DIR, file);
                const newPath = path.join(DARKSTALKERSTIN_DIR, newFileName);
                
                // Rename the file
                fs.renameSync(oldPath, newPath);
                
                console.log(`     ✅ ${file} → ${newFileName}`);
                renamedCount2++;
            } else {
                console.log(`     ⏭️  Skipped: ${file} (doesn't need renaming)`);
                skippedCount2++;
            }
        }
        
        console.log(`   📈 darkstalkerstin folder: ${renamedCount2} renamed, ${skippedCount2} skipped`);
        
    } catch (error) {
        console.error('❌ Error processing darkstalkerstin folder:', error);
    }
    
    console.log('\n🎉 All Darkstalkers filename fixes completed!');
    console.log(`📊 Total Summary:`);
    console.log(`   - darkstalkers folder: ${renamedCount1} files renamed`);
    console.log(`   - darkstalkerstin folder: ${renamedCount2} files renamed`);
}

// Run the fix
fixDarkstalkersFilenames();

