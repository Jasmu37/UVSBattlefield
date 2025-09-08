// Working Card Gauntlet - Final Validation Test
// Tests our ability parsing against the entire card database

const fs = require('fs');
const path = require('path');
const { SimpleAbilityParser } = require('./ability_parser_test.js');

class WorkingCardGauntlet {
    constructor() {
        this.parser = new SimpleAbilityParser();
        this.results = {
            totalCards: 0,
            totalAbilities: 0,
            allAbilities: [],
            cardTypes: {},
            sampleFailures: []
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
     * Extract all abilities from a card
     */
    extractAbilities(card) {
        const abilities = [];
        
        // From abilities array
        if (card.abilities && Array.isArray(card.abilities)) {
            card.abilities.forEach(ability => {
                if (ability && typeof ability === 'string' && ability.trim().length > 0) {
                    abilities.push(ability.trim());
                }
            });
        }
        
        // From text field
        if (card.text && typeof card.text === 'string' && card.text.trim().length > 0) {
            const text = card.text.toLowerCase();
            if (!text.includes('flavor:') && !text.includes('artist:') && text.length > 10) {
                abilities.push(card.text.trim());
            }
        }
        
        // From keywords field
        if (card.keywords && typeof card.keywords === 'string' && card.keywords.trim().length > 0) {
            abilities.push(`Keyword: ${card.keywords.trim()}`);
        }
        
        return abilities;
    }

    /**
     * Process all cards and collect abilities
     */
    processAllCards() {
        const database = this.loadCardDatabase();
        
        console.log('📋 Extracting all abilities from cards...\n');
        
        for (const [cardId, card] of Object.entries(database)) {
            this.results.totalCards++;
            
            // Track card type
            const cardType = card.card_type || card.type || 'Unknown';
            this.results.cardTypes[cardType] = (this.results.cardTypes[cardType] || 0) + 1;
            
            // Extract abilities
            const abilities = this.extractAbilities(card);
            abilities.forEach(ability => {
                this.results.totalAbilities++;
                this.results.allAbilities.push({
                    text: ability,
                    cardName: card.name || 'Unknown',
                    cardId: cardId,
                    cardType: cardType
                });
            });
            
            // Progress indicator
            if (this.results.totalCards % 1000 === 0) {
                console.log(`📊 Processed ${this.results.totalCards} cards, found ${this.results.totalAbilities} abilities...`);
            }
        }
        
        console.log(`\n✅ Extraction complete!`);
        console.log(`📈 Total abilities collected: ${this.results.totalAbilities}`);
    }

    /**
     * Run the complete parsing test
     */
    async runGauntlet() {
        console.log('🏟️  === WORKING CARD GAUNTLET - FINAL VALIDATION ===\n');
        console.log('🎯 Testing Ability Parser against entire UVS card database...\n');
        
        // Extract all abilities
        this.processAllCards();
        
        console.log('\n⚙️  Running parser against all abilities...\n');
        
        // Test parsing on all abilities
        const abilityTexts = this.results.allAbilities.map(a => a.text);
        const parseResults = this.parser.testParsing(abilityTexts);
        
        // Generate comprehensive report
        this.generateFinalReport(parseResults);
    }

    /**
     * Generate the final comprehensive report
     */
    generateFinalReport(parseResults) {
        console.log('\n🏆 === FINAL GAUNTLET RESULTS ===\n');
        
        // Overall statistics
        console.log('📊 OVERALL STATISTICS:');
        console.log(`   Total Cards Processed: ${this.results.totalCards.toLocaleString()}`);
        console.log(`   Total Abilities Found: ${this.results.totalAbilities.toLocaleString()}`);
        console.log(`   Successfully Parsed: ${parseResults.successful.toLocaleString()}`);
        console.log(`   Failed to Parse: ${parseResults.failed.toLocaleString()}`);
        
        const successRate = parseResults.total > 0 ? 
            ((parseResults.successful / parseResults.total) * 100).toFixed(2) : 0;
        console.log(`   Success Rate: ${successRate}%\n`);
        
        // Card type breakdown
        console.log('🎴 CARD TYPE BREAKDOWN:');
        Object.entries(this.results.cardTypes)
            .sort(([,a], [,b]) => b - a)
            .forEach(([type, count]) => {
                console.log(`   ${type}: ${count.toLocaleString()} cards`);
            });
        console.log('');
        
        // Ability type analysis
        console.log('⚡ ABILITY TYPE ANALYSIS:');
        Object.entries(parseResults.types)
            .sort(([,a], [,b]) => b - a)
            .forEach(([type, count]) => {
                console.log(`   ${type}: ${count.toLocaleString()} abilities`);
            });
        console.log('');
        
        // Keyword frequency
        console.log('🔥 KEYWORD FREQUENCY (Top 15):');
        Object.entries(parseResults.keywords)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 15)
            .forEach(([keyword, count]) => {
                console.log(`   ${keyword}: ${count.toLocaleString()} occurrences`);
            });
        console.log('');
        
        // Complexity analysis
        console.log('🧠 COMPLEXITY ANALYSIS:');
        Object.entries(parseResults.complexity)
            .sort(([,a], [,b]) => b - a)
            .forEach(([complexity, count]) => {
                console.log(`   ${complexity}: ${count.toLocaleString()} abilities`);
            });
        console.log('');
        
        // Pattern analysis
        console.log('🔍 COMMON PATTERNS (Top 10):');
        Object.entries(parseResults.patterns)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 10)
            .forEach(([pattern, count]) => {
                console.log(`   ${pattern}: ${count.toLocaleString()} occurrences`);
            });
        console.log('');
        
        // Failure analysis
        if (parseResults.failures.length > 0) {
            console.log('❌ PARSING FAILURES:');
            console.log(`   Total Failed: ${parseResults.failures.length}\n`);
            
            console.log('📝 Sample Failures (First 20):');
            parseResults.failures.slice(0, 20).forEach((failure, index) => {
                const ability = this.results.allAbilities[failure.index];
                console.log(`   ${index + 1}. "${failure.text.substring(0, 80)}${failure.text.length > 80 ? '...' : ''}"`);
                console.log(`      Card: ${ability.cardName} (${ability.cardType})`);
                console.log(`      Error: ${failure.error}\n`);
            });
        } else {
            console.log('🎉 PERFECT SCORE! All abilities parsed successfully!\n');
        }
        
        // Final assessment
        console.log('🎯 === FINAL ASSESSMENT ===');
        if (successRate >= 95) {
            console.log('🏆 EXCELLENT: Ability Resolution Engine is production-ready!');
            console.log('✅ The parser successfully handles the vast majority of UVS abilities.');
        } else if (successRate >= 85) {
            console.log('✅ GOOD: Engine performs well with minor gaps to address.');
            console.log('⚠️  Consider implementing additional parsing patterns for edge cases.');
        } else if (successRate >= 70) {
            console.log('⚠️  ACCEPTABLE: Engine functional but needs improvement.');
            console.log('🔧 Focus on implementing missing ability patterns and keywords.');
        } else {
            console.log('❌ NEEDS WORK: Significant parsing issues need to be addressed.');
            console.log('🛠️  Major parser improvements required before production use.');
        }
        
        console.log(`\n📊 Final Success Rate: ${successRate}%`);
        console.log(`🎯 Abilities Successfully Parsed: ${parseResults.successful.toLocaleString()}/${parseResults.total.toLocaleString()}`);
        console.log('\n🏟️  Card Gauntlet Complete! 🏟️\n');
    }
}

// Run the gauntlet
if (require.main === module) {
    const gauntlet = new WorkingCardGauntlet();
    gauntlet.runGauntlet().catch(error => {
        console.error('💥 Gauntlet failed with error:', error);
        process.exit(1);
    });
}

module.exports = { WorkingCardGauntlet };
