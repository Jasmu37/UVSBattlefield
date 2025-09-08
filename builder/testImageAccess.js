const fs = require('fs');
const path = require('path');

// Function to test image access
function testImageAccess() {
    console.log('🔍 Testing image accessibility...');
    
    // Check if combined_images folder exists
    const imagesPath = path.join(__dirname, 'combined_images');
    console.log(`📁 Images path: ${imagesPath}`);
    console.log(`📁 Path exists: ${fs.existsSync(imagesPath)}`);
    
    if (!fs.existsSync(imagesPath)) {
        console.log('❌ combined_images folder not found!');
        return;
    }
    
    // Get a few sample files
    const files = fs.readdirSync(imagesPath).filter(file => file.endsWith('.jpg'));
    console.log(`📁 Found ${files.length} image files`);
    
    if (files.length === 0) {
        console.log('❌ No image files found!');
        return;
    }
    
    // Test a few specific files
    const testFiles = files.slice(0, 3);
    console.log('\n🧪 Testing specific files:');
    
    testFiles.forEach((file, index) => {
        const filePath = path.join(imagesPath, file);
        const stats = fs.statSync(filePath);
        const testUrl = `http://localhost:3000/combined_images/${file}`;
        
        console.log(`\n📋 Test ${index + 1}: ${file}`);
        console.log(`   📁 File exists: ✅ (${(stats.size / 1024).toFixed(1)} KB)`);
        console.log(`   🌐 Test URL: ${testUrl}`);
        console.log(`   💡 Try opening this URL in your browser to test`);
    });
    
    // Check for SoulCalibur files specifically
    const scqosFiles = files.filter(file => file.includes('_scqos_'));
    console.log(`\n🎯 SoulCalibur 4: Quest of Souls files: ${scqosFiles.length}`);
    
    if (scqosFiles.length > 0) {
        console.log('📋 Sample SoulCalibur files:');
        scqosFiles.slice(0, 3).forEach(file => {
            const testUrl = `http://localhost:3000/combined_images/${file}`;
            console.log(`   - ${file}`);
            console.log(`     URL: ${testUrl}`);
        });
    }
    
    console.log('\n💡 To test if images are accessible:');
    console.log('   1. Make sure your server is running on port 3000');
    console.log('   2. Try opening one of the test URLs in your browser');
    console.log('   3. If you see the image, static serving is working');
    console.log('   4. If you get a 404, there\'s a server configuration issue');
}
