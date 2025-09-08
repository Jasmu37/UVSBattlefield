// Simplified Ability Parser for Card Gauntlet Testing
// This avoids the encoding issues with the main file

class SimpleAbilityParser {
    constructor() {
        this.keywords = [
            'stun', 'breaker', 'multiple', 'reversal', 'terrain', 'throw', 'unique',
            'drive', 'blitz', 'deflect', 'echo', 'ex', 'flash', 'frenzy', 'safe',
            'shift', 'tenacious', 'powerful', 'desperation', 'combo'
        ];
    }

    /**
     * Parse an ability string and return basic analysis
     */
    parseAbility(abilityText) {
        if (!abilityText || typeof abilityText !== 'string') {
            return { success: false, error: 'Invalid ability text' };
        }

        const text = abilityText.toLowerCase().trim();
        const result = {
            success: true,
            type: 'unknown',
            keywords: [],
            complexity: 'simple',
            patterns: []
        };

        // Determine ability type
        if (text.includes('enhance') || text.startsWith('e ')) {
            result.type = 'enhance';
        } else if (text.includes('response') || text.startsWith('r ')) {
            result.type = 'response';
        } else if (text.includes('form') || text.startsWith('f ')) {
            result.type = 'form';
        } else if (text.includes('keyword:')) {
            result.type = 'keyword';
        }

        // Find keywords
        this.keywords.forEach(keyword => {
            if (text.includes(keyword)) {
                result.keywords.push(keyword);
            }
        });

        // Determine complexity
        if (text.length > 200 || text.includes('if') || text.includes('choose') || text.includes('or')) {
            result.complexity = 'complex';
        } else if (text.length > 100 || text.includes('after') || text.includes('before')) {
            result.complexity = 'moderate';
        }

        // Look for common patterns
        const patterns = [
            'damage', 'speed', 'commit', 'discard', 'draw', 'mill', 'flip',
            'build', 'destroy', 'remove', 'add', 'get', 'block', 'attack'
        ];

        patterns.forEach(pattern => {
            if (text.includes(pattern)) {
                result.patterns.push(pattern);
            }
        });

        return result;
    }

    /**
     * Test parsing capabilities
     */
    testParsing(abilities) {
        const results = {
            total: abilities.length,
            successful: 0,
            failed: 0,
            types: {},
            keywords: {},
            complexity: {},
            patterns: {},
            failures: []
        };

        abilities.forEach((ability, index) => {
            try {
                const parsed = this.parseAbility(ability);
                
                if (parsed.success) {
                    results.successful++;
                    
                    // Track types
                    results.types[parsed.type] = (results.types[parsed.type] || 0) + 1;
                    
                    // Track keywords
                    parsed.keywords.forEach(keyword => {
                        results.keywords[keyword] = (results.keywords[keyword] || 0) + 1;
                    });
                    
                    // Track complexity
                    results.complexity[parsed.complexity] = (results.complexity[parsed.complexity] || 0) + 1;
                    
                    // Track patterns
                    parsed.patterns.forEach(pattern => {
                        results.patterns[pattern] = (results.patterns[pattern] || 0) + 1;
                    });
                } else {
                    results.failed++;
                    results.failures.push({
                        index: index,
                        text: ability,
                        error: parsed.error
                    });
                }
            } catch (error) {
                results.failed++;
                results.failures.push({
                    index: index,
                    text: ability,
                    error: error.message
                });
            }
        });

        return results;
    }
}

module.exports = { SimpleAbilityParser };
