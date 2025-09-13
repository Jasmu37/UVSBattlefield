#!/usr/bin/env node

/**
 * UVS Email Package Creator
 * Creates a complete, self-contained zip file with all UVS components
 * Ready for email distribution and validation
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 UVS Email Package Creator');
console.log('============================');

// Create package directory
const packageDir = 'uvs_email_package';
const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);

console.log(`📦 Creating package: ${packageDir}`);

// Clean and create package directory
if (fs.existsSync(packageDir)) {
    fs.rmSync(packageDir, { recursive: true, force: true });
}
fs.mkdirSync(packageDir, { recursive: true });

// Core components to include
const components = [
    // Main application files
    'index.html',
    'script.js', 
    'styles.css',
    'getData.js',
    'enhance_database_for_game.js',
    
    // Database
    'src/complete_card_database.json',
    
    // Builder components
    'builder/game_mode.html',
    'builder/game_mode.css', 
    'builder/game_mode.js',
    'builder/game-engine.js',
    'builder/game_mode/game-engine.js',
    'builder/game_mode/master_execution_engine.js',
    'builder/game_mode/universal_ability_system.js',
    'builder/game_mode/ability_timing_system.js',
    'builder/game_mode/advanced_abilities.js',
    'builder/game_mode/character_ability_integration.js',
    'builder/game_mode/game_integration.js',
    'builder/game_mode/ui-controller.js',
    'builder/game_mode/uvs_2025_mechanics.js',
    'builder/game_mode/live_card_tester.html',
    'builder/game_mode/game_mode_launcher.html',
    'builder/game_mode/game_mode_reference.html',
    'builder/game_mode/complete_timing_test.html',
    'builder/game_mode/simple_card_gauntlet.js',
    'builder/game_mode/working_card_gauntlet.js',
    'builder/game_mode/playtest_data.js',
    'builder/game_mode/simple_coin_flip.js',
    'builder/game_mode/card_gauntlet.js',
    'builder/game_mode/card_image_connector.js',
    'builder/game_mode/game_startup.js',
    'builder/game_mode/game_startup_with_abilities.js',
    'builder/game_mode/complete_card_database.json',
    
    // Test files
    'builder/game_mode/game_setup.test.js',
    'builder/game_mode/ability_parser_test.js',
    'builder/game_mode/ability_execution_test.html',
    
    // Implementation files
    'builder/game_mode/ability_system.py',
    'builder/game_mode/game_ability_integration.py',
    'builder/game_mode/advanced_ability_implementation.js',
    'builder/game_mode/cancel_effects_implementation.js',
    'builder/game_mode/commit_effects_implementation.js',
    'builder/game_mode/destroy_effects_implementation.js',
    'builder/game_mode/flip_effects_implementation.js',
    'builder/game_mode/other_effects_implementation.js',
    'builder/game_mode/remove_effects_implementation.js',
    'builder/game_mode/response_abilities_implementation.js',
    'builder/game_mode/generalized_card_ability_system.js',
    'builder/game_mode/universal_ability_system.js',
    
    // Documentation
    'builder/game_mode/UVS_COMPLETE_IMPLEMENTATION_PLAN.md',
    'builder/game_mode/UVS_RULES_ANALYSIS.md'
];

// Copy files to package directory
console.log('📋 Copying components...');
let copiedCount = 0;
let skippedCount = 0;

components.forEach(component => {
    const sourcePath = component;
    const destPath = path.join(packageDir, component);
    const destDir = path.dirname(destPath);
    
    try {
        // Create destination directory if it doesn't exist
        if (!fs.existsSync(destDir)) {
            fs.mkdirSync(destDir, { recursive: true });
        }
        
        // Copy file if it exists
        if (fs.existsSync(sourcePath)) {
            fs.copyFileSync(sourcePath, destPath);
            console.log(`✅ ${component}`);
            copiedCount++;
        } else {
            console.log(`⚠️  ${component} (not found)`);
            skippedCount++;
        }
    } catch (error) {
        console.log(`❌ ${component} (error: ${error.message})`);
        skippedCount++;
    }
});

// Create package.json for the email package
const packageJson = {
    "name": "uvs-email-package",
    "version": "1.0.0",
    "description": "Complete UVS Card Game Engine - Email Package",
    "main": "index.html",
    "scripts": {
        "start": "node server.js",
        "test": "cd builder/game_mode && npx jest game_setup.test.js --verbose",
        "launch": "open index.html"
    },
    "dependencies": {
        "express": "^4.18.2",
        "cors": "^2.8.5"
    },
    "devDependencies": {
        "jest": "^30.1.2"
    },
    "keywords": ["uvs", "card-game", "engine", "validation"],
    "author": "UVS Development Team",
    "license": "MIT"
};

fs.writeFileSync(
    path.join(packageDir, 'package.json'), 
    JSON.stringify(packageJson, null, 2)
);

// Create README for the package
const readme = `# UVS Card Game Engine - Email Package

## 🚀 Complete Implementation Ready for Validation

This package contains the complete UVS Card Game Engine implementation with:

### ✅ Core Components
- **Deckbuilder**: Complete card database and deck construction
- **Game Launcher**: HTML interface for starting games
- **Game Engine**: Full game logic with master execution system
- **Database**: Complete card database with all abilities
- **Server**: Express.js server for local testing

### 🧪 Testing Suite
- **Jest Tests**: Complete test suite for validation
- **Live Tester**: Interactive card ability testing
- **Timing Tests**: Comprehensive timing system validation

### 🎯 Phase 1 Implementation
- **Master Execution Engine**: Unified ability parsing and execution
- **Atomic Game Actions**: Complete library of game mechanics
- **Universal Ability System**: Handles all card abilities
- **Timing System**: Proper phase and priority management

## 🚀 Quick Start

1. **Install Dependencies**:
   \`\`\`bash
   npm install
   \`\`\`

2. **Run Tests**:
   \`\`\`bash
   npm test
   \`\`\`

3. **Start Server**:
   \`\`\`bash
   npm start
   \`\`\`

4. **Open Game**:
   - Open \`index.html\` in browser
   - Or use \`npm run launch\`

## 📋 Validation Checklist

- [ ] All Jest tests pass
- [ ] Game engine initializes correctly
- [ ] Card abilities execute properly
- [ ] Timing system works as expected
- [ ] Database loads without errors
- [ ] UI responds correctly

## 🔧 Technical Details

- **Framework**: Vanilla JavaScript + Express.js
- **Testing**: Jest
- **Database**: JSON-based card database
- **Architecture**: Master execution engine with atomic actions

## 📧 Package Information

- **Created**: ${new Date().toISOString()}
- **Version**: 1.0.0
- **Status**: Ready for validation
- **Phase**: 1 (Complete)

---

**Ready for validation! 🎯**
`;

fs.writeFileSync(path.join(packageDir, 'README.md'), readme);

// Create server.js for the package
const serverJs = `const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.'));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/api/cards', (req, res) => {
    try {
        const cards = require('./src/complete_card_database.json');
        res.json(cards);
    } catch (error) {
        res.status(500).json({ error: 'Database not found' });
    }
});

app.listen(PORT, () => {
    console.log(\`🚀 UVS Server running on http://localhost:\${PORT}\`);
    console.log('📋 Ready for validation!');
});
`;

fs.writeFileSync(path.join(packageDir, 'server.js'), serverJs);

// Create .gitignore for the package
const gitignore = `node_modules/
*.log
.DS_Store
Thumbs.db
`;

fs.writeFileSync(path.join(packageDir, '.gitignore'), gitignore);

console.log('\n📦 Package Creation Complete!');
console.log('============================');
console.log(`✅ Files copied: ${copiedCount}`);
console.log(`⚠️  Files skipped: ${skippedCount}`);
console.log(`📁 Package directory: ${packageDir}`);

// Create zip file
console.log('\n🗜️  Creating zip file...');
try {
    const zipCommand = `powershell Compress-Archive -Path "${packageDir}" -DestinationPath "uvs_email_package_${timestamp}.zip" -Force`;
    execSync(zipCommand, { stdio: 'inherit' });
    console.log('✅ Zip file created successfully!');
    console.log(`📦 File: uvs_email_package_${timestamp}.zip`);
} catch (error) {
    console.log('❌ Error creating zip file:', error.message);
    console.log('📁 Manual zip: Package is ready in', packageDir, 'directory');
}

console.log('\n🎯 EMAIL PACKAGE READY!');
console.log('=======================');
console.log('📧 The package is ready to be emailed for validation');
console.log('📋 Contains: Deckbuilder + Launcher + Game Mode + Database + Server');
console.log('🧪 Includes: Complete test suite for validation');
console.log('🚀 Status: Phase 1 Complete - Ready for validation!');
