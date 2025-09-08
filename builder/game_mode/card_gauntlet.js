// UVS Card Gauntlet - Final Validation of Ability Resolution Engine
// Tests every single card ability in the database against our parser

const fs = require('fs');
const path = require('path');

// Import the generalized card ability system
const { GeneralizedCardAbilitySystem } = require('./generalized_card_ability_system.js');

class CardGauntlet {
    constructor() {
        this.abilitySystem = new GeneralizedCardAbilitySystem();
        this.results = {
            totalCards: 0,
            totalAbilities: 0,
            successfullyParsed: 0,
            failed: [],
            warnings: [],
            cardTypes: {},
            keywordCounts: {},
            abilityTypes: {}
        };
    }

    /**
     * Load the complete card database
     */
    loadCardDatabase() {
        try {
            const dbPath = path.join(__dirname, '../../src/complete_card_database.json');
            console.log(`📊 Loading card database from: ${dbPath}`);
            
            const rawData = fs.readFileSync(dbPath, 'utf8');
            const database = JSON.parse(rawData);
            
            console.log(`✅ Database loaded successfully`);
            console.log(`📈 Total cards in database: ${Object.keys(database).length}`);
            
            return database;
        } catch (error) {
            console.error('❌ Failed to load card database:', error.message);
            process.exit(1);
        }
    }

    /**
     * Parse a single ability string and track results
     */
    parseAbility(abilityText, cardName, cardId) {
        try {
            // Use the master parser from our ability system
            const parsedResult = this.abilitySystem.parseAdvancedAbility(abilityText);
            
            // Check if parsing was successful
            if (parsedResult && parsedResult.success !== false) {
                this.results.successfullyParsed++;
                
                // Track ability types
                if (parsedResult.type) {
                    this.results.abilityTypes[parsedResult.type] = (this.results.abilityTypes[parsedResult.type] || 0) + 1;
                }
                
                // Track keywords found
                if (parsedResult.keywords && parsedResult.keywords.length > 0) {
                    parsedResult.keywords.forEach(keyword => {
                        this.results.keywordCounts[keyword] = (this.results.keywordCounts[keyword] || 0) + 1;
                    });
                }
                
                return true;
            } else {
                // Parsing failed
                this.results.failed.push({
                    cardName: cardName,
                    cardId: cardId,
                    abilityText: abilityText,
                    reason: parsedResult?.error || 'Unknown parsing failure'
                });
                return false;
            }
        } catch (error) {
            // Exception during parsing
            this.results.failed.push({
                cardName: cardName,
                cardId: cardId,
                abilityText: abilityText,
                reason: `Parser exception: ${error.message}`
            });
            return false;
        }
    }

    /**
     * Process a single card and all its abilities
     */
    processCard(card, cardId) {
        this.results.totalCards++;
        
        // Track card types
        const cardType = card.card_type || card.type || 'Unknown';
        this.results.cardTypes[cardType] = (this.results.cardTypes[cardType] || 0) + 1;
        
        // Process all abilities for this card
        if (card.abilities && Array.isArray(card.abilities)) {
            card.abilities.forEach(ability => {
                if (ability && typeof ability === 'string' && ability.trim().length > 0) {
                    this.results.totalAbilities++;
                    this.parseAbility(ability, card.name || 'Unknown Card', cardId);
                }
            });
        }
        
        // Also check for text field (some cards might have abilities there)
        if (card.text && typeof card.text === 'string' && card.text.trim().length > 0) {
            // Skip if it's just flavor text or basic stats
            const textLower = card.text.toLowerCase();
            if (!textLower.includes('flavor:') && 
                !textLower.includes('artist:') && 
                textLower.length > 10 && 
                (textLower.includes('e ') || textLower.includes('f ') || textLower.includes('r ') || 
                 textLower.includes('enhance') || textLower.includes('form') || textLower.includes('response'))) {
                
                this.results.totalAbilities++;
                this.parseAbility(card.text, card.name || 'Unknown Card', cardId);
            }
        }
        
        // Check for keyword abilities in keywords field
        if (card.keywords && typeof card.keywords === 'string' && card.keywords.trim().length > 0) {
            this.results.totalAbilities++;
            this.parseAbility(`Keyword: ${card.keywords}`, card.name || 'Unknown Card', cardId);
        }
    }

    /**
     * Run the complete gauntlet test
     */
    async runGauntlet() {
        console.log('🏟️  === UVS CARD GAUNTLET - FINAL VALIDATION ===\n');
        console.log('🎯 Testing Ability Resolution Engine against entire card database...\n');
        
        // Load database
        const database = this.loadCardDatabase();
        
        console.log('⚙️  Initializing Ability Resolution Engine...');
        console.log('📋 Processing all cards and abilities...\n');
        
        // Process every card
        let processedCount = 0;
        const totalCards = Object.keys(database).length;
        
        for (const [cardId, card] of Object.entries(database)) {
            this.processCard(card, cardId);
            processedCount++;
            
            // Show progress every 1000 cards
            if (processedCount % 1000 === 0) {
                console.log(`📊 Processed ${processedCount}/${totalCards} cards...`);
            }
        }
        
        // Generate final report
        this.generateReport();
    }

    /**
     * Generate comprehensive final report
     */
    generateReport() {
        console.log('\n🏆 === FINAL GAUNTLET RESULTS ===\n');
        
        // Summary statistics
        console.log('📈 SUMMARY STATISTICS:');
        console.log(`   Total Cards Processed: ${this.results.totalCards}`);
        console.log(`   Total Abilities Found: ${this.results.totalAbilities}`);
        console.log(`   Successfully Parsed: ${this.results.successfullyParsed}`);
        console.log(`   Failed to Parse: ${this.results.failed.length}`);
        
        const successRate = this.results.totalAbilities > 0 ? 
            ((this.results.successfullyParsed / this.results.totalAbilities) * 100).toFixed(2) : 0;
        console.log(`   Success Rate: ${successRate}%\n`);
        
        // Card type breakdown
        console.log('🎴 CARD TYPE BREAKDOWN:');
        Object.entries(this.results.cardTypes)
            .sort(([,a], [,b]) => b - a)
            .forEach(([type, count]) => {
                console.log(`   ${type}: ${count} cards`);
            });
        console.log('');
        
        // Ability type breakdown
        if (Object.keys(this.results.abilityTypes).length > 0) {
            console.log('⚡ ABILITY TYPE BREAKDOWN:');
            Object.entries(this.results.abilityTypes)
                .sort(([,a], [,b]) => b - a)
                .forEach(([type, count]) => {
                    console.log(`   ${type}: ${count} abilities`);
                });
            console.log('');
        }
        
        // Keyword frequency
        if (Object.keys(this.results.keywordCounts).length > 0) {
            console.log('🔥 TOP KEYWORDS FOUND:');
            Object.entries(this.results.keywordCounts)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 20) // Top 20 keywords
                .forEach(([keyword, count]) => {
                    console.log(`   ${keyword}: ${count} occurrences`);
                });
            console.log('');
        }
        
        // Failed abilities report
        if (this.results.failed.length > 0) {
            console.log('❌ FAILED TO PARSE ABILITIES:');
            console.log(`   Total Failed: ${this.results.failed.length}\n`);
            
            // Group failures by reason
            const failuresByReason = {};
            this.results.failed.forEach(failure => {
                const reason = failure.reason || 'Unknown';
                if (!failuresByReason[reason]) {
                    failuresByReason[reason] = [];
                }
                failuresByReason[reason].push(failure);
            });
            
            Object.entries(failuresByReason).forEach(([reason, failures]) => {
                console.log(`   📋 ${reason} (${failures.length} failures):`);
                failures.slice(0, 10).forEach(failure => { // Show first 10 of each type
                    console.log(`      • "${failure.abilityText}" (${failure.cardName})`);
                });
                if (failures.length > 10) {
                    console.log(`      ... and ${failures.length - 10} more`);
                }
                console.log('');
            });
            
            // Detailed failure list
            console.log('📝 COMPLETE FAILURE LIST:');
            this.results.failed.forEach((failure, index) => {
                console.log(`   ${index + 1}. Card: "${failure.cardName}" (ID: ${failure.cardId})`);
                console.log(`      Ability: "${failure.abilityText}"`);
                console.log(`      Reason: ${failure.reason}\n`);
            });
        } else {
            console.log('🎉 PERFECT SCORE! All abilities parsed successfully!\n');
        }
        
        // Final assessment
        console.log('🎯 === FINAL ASSESSMENT ===');
        if (successRate >= 95) {
            console.log('🏆 EXCELLENT: Ability Resolution Engine is production-ready!');
        } else if (successRate >= 85) {
            console.log('✅ GOOD: Engine performs well with minor gaps to address.');
        } else if (successRate >= 70) {
            console.log('⚠️  ACCEPTABLE: Engine functional but needs improvement.');
        } else {
            console.log('❌ NEEDS WORK: Significant parsing issues need to be addressed.');
        }
        
        console.log(`📊 Final Success Rate: ${successRate}%`);
        console.log('🏟️  Gauntlet Complete!\n');
    }
}

// Export for use in other modules
module.exports = { CardGauntlet };

// Run if called directly
if (require.main === module) {
    const gauntlet = new CardGauntlet();
    gauntlet.runGauntlet().catch(error => {
        console.error('💥 Gauntlet failed with error:', error);
        process.exit(1);
    });
}
