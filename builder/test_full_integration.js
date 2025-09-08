// COMPREHENSIVE INTEGRATION TEST
// This script tests all the integration fixes we've made

console.log('🧪 Starting Comprehensive Integration Test...');

function testIntegration() {
    const results = {
        universalAbilitySystem: false,
        characterAbilityIntegration: false,
        gameEngine: false,
        cardDatabase: false,
        functionExposure: false
    };

    // Test 1: Universal Ability System
    console.log('🔍 Test 1: Universal Ability System');
    if (window.UNIVERSAL_ABILITY_SYSTEM) {
        console.log('✅ UNIVERSAL_ABILITY_SYSTEM exists');
        
        // Check if triggerPhaseEffects is exposed
        if (typeof window.UNIVERSAL_ABILITY_SYSTEM.triggerPhaseEffects === 'function') {
            console.log('✅ triggerPhaseEffects function is exposed');
            results.functionExposure = true;
        } else {
            console.error('❌ triggerPhaseEffects function is missing');
        }
        
        // Check if setupTrigger is exposed
        if (typeof window.UNIVERSAL_ABILITY_SYSTEM.setupTrigger === 'function') {
            console.log('✅ setupTrigger function is exposed');
        } else {
            console.error('❌ setupTrigger function is missing');
        }
        
        results.universalAbilitySystem = true;
    } else {
        console.error('❌ UNIVERSAL_ABILITY_SYSTEM not found');
    }

    // Test 2: Character Ability Integration
    console.log('🔍 Test 2: Character Ability Integration');
    if (window.characterAbilityIntegration) {
        console.log('✅ characterAbilityIntegration exists');
        
        // Check if character database is loaded
        if (window.characterAbilityIntegration.characterDatabase) {
            const db = window.characterAbilityIntegration.characterDatabase;
            console.log(`📚 Character database type: ${typeof db}, isArray: ${Array.isArray(db)}`);
            
            if (Array.isArray(db)) {
                console.log(`✅ Character database is Array with ${db.length} characters`);
                
                // Test find function
                if (typeof db.find === 'function') {
                    console.log('✅ Character database has find method');
                    results.characterAbilityIntegration = true;
                } else {
                    console.error('❌ Character database missing find method');
                }
            } else {
                console.error('❌ Character database is not an Array');
            }
        } else {
            console.warn('⚠️ Character database not yet loaded');
        }
    } else {
        console.error('❌ characterAbilityIntegration not found');
    }

    // Test 3: Game Engine
    console.log('🔍 Test 3: Game Engine');
    if (window.uvsGame) {
        console.log('✅ uvsGame exists');
        
        // Check if card database is loaded
        if (window.uvsGame.cardDatabase && Object.keys(window.uvsGame.cardDatabase).length > 0) {
            console.log(`✅ Game engine card database loaded with ${Object.keys(window.uvsGame.cardDatabase).length} cards`);
            results.cardDatabase = true;
        } else {
            console.warn('⚠️ Game engine card database not yet loaded');
        }
        
        // Check if triggerPhaseEffects method exists
        if (typeof window.uvsGame.triggerPhaseEffects === 'function') {
            console.log('✅ Game engine has triggerPhaseEffects method');
        } else {
            console.error('❌ Game engine missing triggerPhaseEffects method');
        }
        
        results.gameEngine = true;
    } else {
        console.error('❌ uvsGame not found');
    }

    // Test 4: Integration Communication
    console.log('🔍 Test 4: Integration Communication');
    try {
        if (window.UNIVERSAL_ABILITY_SYSTEM && typeof window.UNIVERSAL_ABILITY_SYSTEM.triggerPhaseEffects === 'function') {
            // Test calling the function
            const testResult = window.UNIVERSAL_ABILITY_SYSTEM.triggerPhaseEffects('test', { test: true }, {});
            console.log('✅ Successfully called triggerPhaseEffects');
        }
        
        if (window.UNIVERSAL_ABILITY_SYSTEM && typeof window.UNIVERSAL_ABILITY_SYSTEM.setupTrigger === 'function') {
            // Test calling setupTrigger
            window.UNIVERSAL_ABILITY_SYSTEM.setupTrigger('testEvent', () => console.log('Test trigger'));
            console.log('✅ Successfully called setupTrigger');
        }
    } catch (error) {
        console.error('❌ Error testing integration communication:', error);
    }

    // Summary
    console.log('📊 Integration Test Results:');
    console.log(`   Universal Ability System: ${results.universalAbilitySystem ? '✅' : '❌'}`);
    console.log(`   Character Ability Integration: ${results.characterAbilityIntegration ? '✅' : '❌'}`);
    console.log(`   Game Engine: ${results.gameEngine ? '✅' : '❌'}`);
    console.log(`   Card Database: ${results.cardDatabase ? '✅' : '❌'}`);
    console.log(`   Function Exposure: ${results.functionExposure ? '✅' : '❌'}`);

    const totalTests = Object.keys(results).length;
    const passedTests = Object.values(results).filter(r => r).length;
    const successRate = (passedTests / totalTests * 100).toFixed(1);

    console.log(`🎯 Integration Success Rate: ${successRate}% (${passedTests}/${totalTests})`);

    if (successRate >= 80) {
        console.log('🎉 Integration test PASSED! Systems are ready.');
    } else {
        console.log('⚠️ Integration test needs attention. Some systems not ready.');
    }

    return results;
}

// Run the test
if (typeof window !== 'undefined') {
    // Browser environment
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', testIntegration);
    } else {
        testIntegration();
    }
} else {
    // Node environment
    console.log('ℹ️ This test is designed for browser environment');
}

