const fs = require('fs');
const path = require('path');

console.log('🔍 Testing Deckbuilder Connection to Game System');
console.log('===============================================');

// Check if all required files exist
const requiredFiles = [
    'deckbuilder.html',
    'deckbuilder.js', 
    'deckbuilder.css',
    'game_mode_launcher.html',
    'server.js',
    'game_decks',
    'game_mode/game_mode.html',
    'game_mode/game-engine.js',
    'game_mode/ui-controller.js'
];

console.log('\n📁 Checking required files:');
let allFilesExist = true;

requiredFiles.forEach(filePath => {
    const fullPath = path.join(__dirname, filePath);
    const exists = fs.existsSync(fullPath);
    const isDir = exists && fs.statSync(fullPath).isDirectory();
    
    console.log(`   ${exists ? '✅' : '❌'} ${filePath} ${isDir ? '(directory)' : ''}`);
    
    if (!exists) {
        allFilesExist = false;
    }
});

// Check if deckbuilder has correct URLs
console.log('\n🔗 Checking deckbuilder URLs:');

const deckbuilderJs = fs.readFileSync(path.join(__dirname, 'deckbuilder.js'), 'utf8');

// Check for correct launcher URL
if (deckbuilderJs.includes('/game_mode_launcher.html')) {
    console.log('   ✅ Launcher URL is correct: /game_mode_launcher.html');
} else {
    console.log('   ❌ Launcher URL is incorrect or missing');
    allFilesExist = false;
}

// Check for correct API endpoints
const apiEndpoints = [
    '/api/export-deck',
    '/api/cards',
    '/api/search',
    '/api/compatible'
];

apiEndpoints.forEach(endpoint => {
    if (deckbuilderJs.includes(endpoint)) {
        console.log(`   ✅ API endpoint found: ${endpoint}`);
    } else {
        console.log(`   ❌ API endpoint missing: ${endpoint}`);
        allFilesExist = false;
    }
});

// Check server endpoints
console.log('\n🖥️  Checking server endpoints:');

const serverJs = fs.readFileSync(path.join(__dirname, 'server.js'), 'utf8');

apiEndpoints.forEach(endpoint => {
    if (serverJs.includes(`app.post('${endpoint}'`) || serverJs.includes(`app.get('${endpoint}'`)) {
        console.log(`   ✅ Server has endpoint: ${endpoint}`);
    } else {
        console.log(`   ❌ Server missing endpoint: ${endpoint}`);
        allFilesExist = false;
    }
});

// Check game_decks directory
console.log('\n📦 Checking game_decks directory:');
const gameDecksDir = path.join(__dirname, 'game_decks');
if (fs.existsSync(gameDecksDir)) {
    const deckFiles = fs.readdirSync(gameDecksDir).filter(f => f.endsWith('.json'));
    console.log(`   ✅ game_decks directory exists with ${deckFiles.length} deck files`);
    
    if (deckFiles.length > 0) {
        console.log('   📄 Example decks:');
        deckFiles.slice(0, 3).forEach(deck => {
            console.log(`      - ${deck}`);
        });
    }
} else {
    console.log('   ❌ game_decks directory missing');
    allFilesExist = false;
}

// Summary
console.log('\n📊 Connection Test Summary:');
if (allFilesExist) {
    console.log('   🎉 SUCCESS: All connections appear to be properly configured!');
    console.log('   🚀 The deckbuilder should now work with your modern game system.');
    console.log('\n💡 Next steps:');
    console.log('   1. Start the server: node server.js');
    console.log('   2. Open deckbuilder: http://localhost:3000/deckbuilder.html');
    console.log('   3. Build a deck and test the "Launch Game" button');
} else {
    console.log('   ❌ ISSUES FOUND: Some connections need to be fixed.');
    console.log('   🔧 Please address the issues marked with ❌ above.');
}

console.log('\n🔗 Key URLs:');
console.log('   • Deckbuilder: http://localhost:3000/deckbuilder.html');
console.log('   • Game Launcher: http://localhost:3000/game_mode_launcher.html');
console.log('   • Game Mode: http://localhost:3000/game_mode/game_mode.html');

