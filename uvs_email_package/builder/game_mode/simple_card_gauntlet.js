// Simple Card Gauntlet - Test card database loading and basic parsing
// This is a simplified version to avoid encoding issues

const fs = require('fs');
const path = require('path');

class SimpleCardGauntlet {
    constructor() {
        this.results = {
            totalCards: 0,
            totalAbilities: 0,
            cardTypes: {},
            abilityPatterns: {},
            sampleAbilities: []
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
     * Analyze ability text patterns
     */
    analyzeAbility(abilityText) {
        const text = abilityText.toLowerCase().trim();
        
        // Look for common patterns
        if (text.includes('e ') || text.includes('enhance')) {
            this.results.abilityPatterns['Enhance'] = (this.results.abilityPatterns['Enhance'] || 0) + 1;
        }
        if (text.includes('f ') || text.includes('form')) {
            this.results.abilityPatterns['Form'] = (this.results.abilityPatterns['Form'] || 0) + 1;
        }
        if (text.includes('r ') || text.includes('response')) {
            this.results.abilityPatterns['Response'] = (this.results.abilityPatterns['Response'] || 0) + 1;
        }
        if (text.includes('stun')) {
            this.results.abilityPatterns['Stun'] = (this.results.abilityPatterns['Stun'] || 0) + 1;
        }
        if (text.includes('breaker')) {
            this.results.abilityPatterns['Breaker'] = (this.results.abilityPatterns['Breaker'] || 0) + 1;
        }
        if (text.includes('multiple')) {
            this.results.abilityPatterns['Multiple'] = (this.results.abilityPatterns['Multiple'] || 0) + 1;
        }
        if (text.includes('unique')) {
            this.results.abilityPatterns['Unique'] = (this.results.abilityPatterns['Unique'] || 0) + 1;
        }
        
        // Store sample abilities
        if (this.results.sampleAbilities.length < 50) {
            this.results.sampleAbilities.push({
                text: abilityText,
                length: abilityText.length
            });
        }
    }

    /**
     * Process a single card
     */
    processCard(card, cardId) {
        this.results.totalCards++;
        
        // Track card types
        const cardType = card.card_type || card.type || 'Unknown';
        this.results.cardTypes[cardType] = (this.results.cardTypes[cardType] || 0) + 1;
        
        // Process abilities array
        if (card.abilities && Array.isArray(card.abilities)) {
            card.abilities.forEach(ability => {
                if (ability && typeof ability === 'string' && ability.trim().length > 0) {
                    this.results.totalAbilities++;
                    this.analyzeAbility(ability);
                }
            });
        }
        
        // Check text field
        if (card.text && typeof card.text === 'string' && card.text.trim().length > 0) {
            const textLower = card.text.toLowerCase();
            if (!textLower.includes('flavor:') && 
                !textLower.includes('artist:') && 
                textLower.length > 10) {
                this.results.totalAbilities++;
                this.analyzeAbility(card.text);
            }
        }
        
        // Check keywords field
        if (card.keywords && typeof card.keywords === 'string' && card.keywords.trim().length > 0) {
            this.results.totalAbilities++;
            this.analyzeAbility(`Keyword: ${card.keywords}`);
        }
    }

    /**
     * Run the simple gauntlet
     */
    async runGauntlet() {
        console.log('🏟️  === SIMPLE CARD GAUNTLET ===\n');
        console.log('📋 Analyzing card database structure and ability patterns...\n');
        
        // Load database
        const database = this.loadCardDatabase();
        
        // Process every card
        let processedCount = 0;
        const totalCards = Object.keys(database).length;
        
        for (const [cardId, card] of Object.entries(database)) {
            this.processCard(card, cardId);
            processedCount++;
            
            if (processedCount % 1000 === 0) {
                console.log(`📊 Processed ${processedCount}/${totalCards} cards...`);
            }
        }
        
        this.generateReport();
    }

    /**
     * Generate report
     */
    generateReport() {
        console.log('\n📊 === ANALYSIS RESULTS ===\n');
        
        console.log('📈 SUMMARY:');
        console.log(`   Total Cards: ${this.results.totalCards}`);
        console.log(`   Total Abilities: ${this.results.totalAbilities}`);
        console.log('');
        
        console.log('🎴 CARD TYPES:');
        Object.entries(this.results.cardTypes)
            .sort(([,a], [,b]) => b - a)
            .forEach(([type, count]) => {
                console.log(`   ${type}: ${count}`);
            });
        console.log('');
        
        console.log('⚡ ABILITY PATTERNS FOUND:');
        Object.entries(this.results.abilityPatterns)
            .sort(([,a], [,b]) => b - a)
            .forEach(([pattern, count]) => {
                console.log(`   ${pattern}: ${count}`);
            });
        console.log('');
        
        console.log('📝 SAMPLE ABILITIES:');
        this.results.sampleAbilities.slice(0, 20).forEach((ability, index) => {
            console.log(`   ${index + 1}. "${ability.text}" (${ability.length} chars)`);
        });
        
        console.log('\n✅ Analysis Complete!');
    }
}

// Run the gauntlet
const gauntlet = new SimpleCardGauntlet();
gauntlet.runGauntlet().catch(error => {
    console.error('💥 Gauntlet failed:', error);
    process.exit(1);
});
