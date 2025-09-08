const { processSample, showStatus } = require('./manualMappingBuilder');

// Function to test a sample filename
async function testSample(filename) {
    console.log('🧪 Testing sample filename...');
    await processSample(filename);
    console.log('\n' + '='.repeat(50));
    showStatus();
}

// Get filename from command line argument
const filename = process.argv[2];

if (!filename) {
    console.log('❌ Please provide a filename as an argument');
    console.log('Usage: node testSample.js <filename>');
    console.log('Example: node testSample.js tmnt01_001.jpg');
    process.exit(1);
}

testSample(filename).catch(console.error);
