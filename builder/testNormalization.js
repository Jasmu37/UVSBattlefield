// Import the functions from the main script
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Set code to full name mapping (copy from main script)
const SET_CODE_MAPPING = {
    'scqos': 'SoulCalibur 4: Quest of Souls',
    'sctos': 'SoulCalibur 4: Tower of Souls',
    'soulcalibur3': 'SoulCalibur 3',
    'soulcalibur6': 'SoulCalibur 6',
    'soularena': 'SoulCalibur 3: Soul Arena',
    'flashofblades': 'SoulCalibur 3: Flash of the Blades',
    'bladesoffury': 'SoulCalibur 3: Blades of Fury',
    'taleofswords': 'SoulCalibur 3: A Tale of Swords & Souls',
    'highercalibur': 'SoulCalibur 3: Higher Calibur',
    'siegfriedvssophitia': 'SoulCalibur 3: Siegfried vs Sophitia',
    'libra': 'SoulCalibur 6: Libra of Souls',
    'darkpath': 'Dark Path'
};

// Function to normalize set name
function normalizeSetName(setCode) {
    const normalized = setCode.toLowerCase().replace(/[^a-z0-9]/g, '');
    return SET_CODE_MAPPING[normalized] || setCode;
}

// Function to normalize card number (remove leading zeros)
function normalizeCardNumber(cardNumber) {
    return cardNumber.replace(/^0+/, '') || '0';
}

// Function to parse filename and extract card details
function parseFilename(filename) {
    // Remove .jpg extension
    const nameWithoutExt = filename.replace('.jpg', '');
    
    // Pattern 1: {BinaryID}_{Set}_{Number}
    let match = nameWithoutExt.match(/^([01]+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            binaryId: match[1],
            setName: normalizeSetName(match[2]),
            cardNumber: normalizeCardNumber(match[3])
        };
    }
    
    // Pattern 2: {CardName}_{Set}_{Number}
    // This pattern handles card names with underscores, followed by set name and number
    match = nameWithoutExt.match(/^(.+)_([a-zA-Z0-9]+)_(\d+)$/);
    if (match) {
        return {
            cardName: match[1].replace(/_/g, ' '),
            setName: normalizeSetName(match[2]),
            cardNumber: normalizeCardNumber(match[3])
        };
    }
    
    return null;
}

// Test the normalization
function testNormalization() {
    console.log('🧪 Testing normalization...');
    
    // Test examples
    const testFiles = [
        'Zankosen_scqos_024.jpg',
        '00101011010000101111_darkpath_140.jpg',
        'Assassins_Secret_scqos_024.jpg'
    ];
    
    testFiles.forEach(filename => {
        console.log(`\n📋 Testing: "${filename}"`);
        const parsed = parseFilename(filename);
        
        if (parsed) {
            console.log('✅ Parsing successful!');
            if (parsed.cardName) console.log(`   Card Name: "${parsed.cardName}"`);
            if (parsed.binaryId) console.log(`   Binary ID: "${parsed.binaryId}"`);
            console.log(`   Set Name: "${parsed.setName}"`);
            console.log(`   Card Number: "${parsed.cardNumber}"`);
        } else {
            console.log('❌ Parsing failed!');
        }
    });
    
    // Test database lookup
    console.log('\n🔍 Testing database lookup...');
    const db = new sqlite3.Database('cards.db');
    
    db.get(
        'SELECT * FROM cards WHERE set_name = ? AND card_number = ?',
        ['SoulCalibur 4: Quest of Souls', '24'],
        (err, row) => {
            if (err) {
                console.error('Database error:', err.message);
            } else if (row) {
                console.log('✅ Found matching card in database:');
                console.log(`   Card: "${row.name}"`);
                console.log(`   Set: "${row.set_name}"`);
                console.log(`   Number: "${row.card_number}"`);
            } else {
                console.log('❌ No matching card found in database');
            }
            
            db.close();
        }
    );
}

testNormalization();
