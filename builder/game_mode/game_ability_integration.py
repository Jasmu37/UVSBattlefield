#!/usr/bin/env python3
"""
Game Ability Integration
Integrates the ability system with the existing UVS game
"""

import json
import re

class GameAbilityIntegration:
    def __init__(self):
        self.ability_system = AbilitySystem()
        
    def generate_ability_functions(self):
        """Generate JavaScript functions for the game"""
        js_code = """
// UVS Ability System Integration
// Generated automatically from ability patterns

class AbilitySystem {
    constructor() {
        this.enhanceCosts = ['Commit', 'Flip', 'Discard', 'Remove', 'Destroy', 'Clear'];
        this.enhanceConditions = ['If this attack deals damage', 'If this attack is blocked', 'If you have'];
        this.responseTriggers = ['After this attack deals damage', 'After your attack resolves', 'At the start of'];
    }
    
    parseAbility(abilityText) {
        if (!abilityText || typeof abilityText !== 'string') {
            return null;
        }
        
        abilityText = abilityText.trim();
        
        // Enhance abilities
        if (abilityText.startsWith('E:') || abilityText.startsWith('Enhance:')) {
            return this.parseEnhanceAbility(abilityText);
        }
        
        // Response abilities
        else if (abilityText.startsWith('R:') || abilityText.startsWith('Response:')) {
            return this.parseResponseAbility(abilityText);
        }
        
        // Other abilities
        else {
            return {type: 'static', effect: abilityText};
        }
    }
    
    parseEnhanceAbility(abilityText) {
        let text = abilityText;
        if (abilityText.startsWith('E:')) {
            text = abilityText.substring(2).trim();
        } else if (abilityText.startsWith('Enhance:')) {
            text = abilityText.substring(8).trim();
        }
        
        // Check for costs
        let cost = null;
        for (let costType of this.enhanceCosts) {
            if (text.toLowerCase().includes(costType.toLowerCase())) {
                cost = costType;
                break;
            }
        }
        
        // Check for conditions
        let condition = null;
        for (let conditionType of this.enhanceConditions) {
            if (text.toLowerCase().includes(conditionType.toLowerCase())) {
                condition = conditionType;
                break;
            }
        }
        
        return {
            type: 'enhance',
            cost: cost,
            condition: condition,
            effect: text,
            originalText: abilityText
        };
    }
    
    parseResponseAbility(abilityText) {
        let text = abilityText;
        if (abilityText.startsWith('R:')) {
            text = abilityText.substring(2).trim();
        } else if (abilityText.startsWith('Response:')) {
            text = abilityText.substring(9).trim();
        }
        
        // Check for triggers
        let trigger = null;
        for (let triggerType of this.responseTriggers) {
            if (text.toLowerCase().includes(triggerType.toLowerCase())) {
                trigger = triggerType;
                break;
            }
        }
        
        return {
            type: 'response',
            trigger: trigger,
            effect: text,
            originalText: abilityText
        };
    }
    
    categorizeCardAbilities(card) {
        const abilities = card.abilities || [];
        const categorized = {
            enhances: [],
            responses: [],
            static: []
        };
        
        for (let ability of abilities) {
            const parsed = this.parseAbility(ability);
            if (parsed) {
                if (parsed.type === 'enhance') {
                    categorized.enhances.push(parsed);
                } else if (parsed.type === 'response') {
                    categorized.responses.push(parsed);
                } else {
                    categorized.static.push(parsed);
                }
            }
        }
        
        return categorized;
    }
    
    canPlayEnhance(card, gameState, playerIndex) {
        const categorized = this.categorizeCardAbilities(card);
        
        for (let enhance of categorized.enhances) {
            // Check cost
            if (enhance.cost) {
                if (!this.canPayCost(enhance.cost, gameState, playerIndex)) {
                    continue;
                }
            }
            
            // Check condition
            if (enhance.condition) {
                if (!this.checkCondition(enhance.condition, gameState, playerIndex)) {
                    continue;
                }
            }
            
            return true;
        }
        
        return false;
    }
    
    canPayCost(cost, gameState, playerIndex) {
        const player = gameState.players[playerIndex];
        
        if (cost === 'Commit') {
            const readyFoundations = player.foundations.filter(f => !f.committed);
            return readyFoundations.length >= 1;
        }
        
        else if (cost === 'Flip') {
            const faceDownFoundations = player.foundations.filter(f => f.faceDown);
            return faceDownFoundations.length >= 1;
        }
        
        else if (cost === 'Discard') {
            return player.hand.length >= 1;
        }
        
        else if (cost === 'Remove') {
            return true; // Can always remove the card itself
        }
        
        else if (cost === 'Destroy') {
            const readyFoundations = player.foundations.filter(f => !f.committed);
            return readyFoundations.length >= 1;
        }
        
        else if (cost === 'Clear') {
            return player.cardPool.length >= 1;
        }
        
        return false;
    }
    
    checkCondition(condition, gameState, playerIndex) {
        const player = gameState.players[playerIndex];
        
        const conditionText = condition.toLowerCase();
        
        if (conditionText.includes('this attack deals damage')) {
            return gameState.lastAttackDealtDamage || false;
        }
        
        else if (conditionText.includes('this attack is blocked')) {
            return gameState.lastAttackWasBlocked || false;
        }
        
        else if (conditionText.includes('this attack is not blocked')) {
            return !(gameState.lastAttackWasBlocked || false);
        }
        
        else if (conditionText.includes('or fewer foundations')) {
            const match = conditionText.match(/(\\d+) or fewer foundations/);
            if (match) {
                const maxFoundations = parseInt(match[1]);
                return player.foundations.length <= maxFoundations;
            }
        }
        
        else if (conditionText.includes('or more foundations')) {
            const match = conditionText.match(/(\\d+) or more foundations/);
            if (match) {
                const minFoundations = parseInt(match[1]);
                return player.foundations.length >= minFoundations;
            }
        }
        
        else if (conditionText.includes('or fewer cards in your hand')) {
            const match = conditionText.match(/(\\d+) or fewer cards in your hand/);
            if (match) {
                const maxCards = parseInt(match[1]);
                return player.hand.length <= maxCards;
            }
        }
        
        else if (conditionText.includes('or more momentum')) {
            const match = conditionText.match(/(\\d+) or more momentum/);
            if (match) {
                const minMomentum = parseInt(match[1]);
                return player.momentum.length >= minMomentum;
            }
        }
        
        else if (conditionText.includes('opponent is at desperation')) {
            const opponent = gameState.players[1 - playerIndex];
            return opponent.health <= 5; // Desperation threshold
        }
        
        return false; // Default to false if condition not recognized
    }
    
    executeEnhanceEffect(effect, gameState, playerIndex) {
        const player = gameState.players[playerIndex];
        const opponent = gameState.players[1 - playerIndex];
        
        const effectText = effect.toLowerCase();
        
        // Damage modifiers
        const damageMatch = effectText.match(/([+-])(\\d+) damage/);
        if (damageMatch) {
            const modifier = damageMatch[1];
            const amount = parseInt(damageMatch[2]);
            if (modifier === '+') {
                gameState.attackSequence.damageModifier = (gameState.attackSequence.damageModifier || 0) + amount;
            } else {
                gameState.attackSequence.damageModifier = (gameState.attackSequence.damageModifier || 0) - amount;
            }
        }
        
        // Speed modifiers
        const speedMatch = effectText.match(/([+-])(\\d+) speed/);
        if (speedMatch) {
            const modifier = speedMatch[1];
            const amount = parseInt(speedMatch[2]);
            if (modifier === '+') {
                gameState.attackSequence.speedModifier = (gameState.attackSequence.speedModifier || 0) + amount;
            } else {
                gameState.attackSequence.speedModifier = (gameState.attackSequence.speedModifier || 0) - amount;
            }
        }
        
        // Draw cards
        const drawMatch = effectText.match(/draw (\\d+) card/);
        if (drawMatch) {
            const amount = parseInt(drawMatch[1]);
            for (let i = 0; i < amount; i++) {
                if (player.deck.length > 0) {
                    const card = player.deck.pop();
                    player.hand.push(card);
                }
            }
        }
        
        // Discard cards
        const discardMatch = effectText.match(/discard (\\d+) card/);
        if (discardMatch) {
            const amount = parseInt(discardMatch[1]);
            for (let i = 0; i < Math.min(amount, player.hand.length); i++) {
                if (player.hand.length > 0) {
                    const card = player.hand.pop();
                    player.discard.push(card);
                }
            }
        }
        
        // Ready foundation
        if (effectText.includes('ready') && effectText.includes('foundation')) {
            const committedFoundations = player.foundations.filter(f => f.committed);
            if (committedFoundations.length > 0) {
                committedFoundations[0].committed = false;
            }
        }
        
        // Commit foundation
        if (effectText.includes('commit') && effectText.includes('foundation')) {
            const readyFoundations = player.foundations.filter(f => !f.committed);
            if (readyFoundations.length > 0) {
                readyFoundations[0].committed = true;
            }
        }
        
        // Lose vitality
        const loseMatch = effectText.match(/lose (\\d+) vitality/);
        if (loseMatch) {
            const amount = parseInt(loseMatch[1]);
            opponent.health = Math.max(0, opponent.health - amount);
        }
        
        // Gain vitality
        const gainMatch = effectText.match(/gain (\\d+) vitality/);
        if (gainMatch) {
            const amount = parseInt(gainMatch[1]);
            player.health = Math.min(player.health + amount, player.character[0].health);
        }
    }
    
    getAvailableEnhances(card, gameState, playerIndex) {
        const categorized = this.categorizeCardAbilities(card);
        const available = [];
        
        for (let enhance of categorized.enhances) {
            if (this.canPlayEnhance(card, gameState, playerIndex)) {
                available.push(enhance);
            }
        }
        
        return available;
    }
    
    // Game integration functions
    checkForEnhanceOpportunities(gameState, playerIndex) {
        const player = gameState.players[playerIndex];
        const opportunities = [];
        
        // Check hand cards
        for (let card of player.hand) {
            const enhances = this.getAvailableEnhances(card, gameState, playerIndex);
            if (enhances.length > 0) {
                opportunities.push({
                    card: card,
                    enhances: enhances,
                    location: 'hand'
                });
            }
        }
        
        // Check card pool
        for (let card of player.cardPool) {
            const enhances = this.getAvailableEnhances(card, gameState, playerIndex);
            if (enhances.length > 0) {
                opportunities.push({
                    card: card,
                    enhances: enhances,
                    location: 'cardPool'
                });
            }
        }
        
        return opportunities;
    }
    
    checkForResponseTriggers(gameState, triggerEvent) {
        const responses = [];
        
        // Check all players for response abilities
        for (let playerIndex = 0; playerIndex < gameState.players.length; playerIndex++) {
            const player = gameState.players[playerIndex];
            
            // Check hand cards
            for (let card of player.hand) {
                const categorized = this.categorizeCardAbilities(card);
                for (let response of categorized.responses) {
                    if (response.trigger && triggerEvent.includes(response.trigger.toLowerCase())) {
                        responses.push({
                            card: card,
                            response: response,
                            playerIndex: playerIndex,
                            location: 'hand'
                        });
                    }
                }
            }
            
            // Check foundations
            for (let foundation of player.foundations) {
                const categorized = this.categorizeCardAbilities(foundation);
                for (let response of categorized.responses) {
                    if (response.trigger && triggerEvent.includes(response.trigger.toLowerCase())) {
                        responses.push({
                            card: foundation,
                            response: response,
                            playerIndex: playerIndex,
                            location: 'foundations'
                        });
                    }
                }
            }
        }
        
        return responses;
    }
}

// Global ability system instance
const abilitySystem = new AbilitySystem();

// Enhanced game functions
function checkEnhanceAbilities() {
    const currentPlayer = game.currentPlayer;
    const opportunities = abilitySystem.checkForEnhanceOpportunities(game, currentPlayer);
    
    if (opportunities.length > 0) {
        console.log('Enhance opportunities found:', opportunities);
        // TODO: Show enhance options to player
        return opportunities;
    }
    
    return [];
}

function checkResponseAbilities(triggerEvent) {
    const responses = abilitySystem.checkForResponseTriggers(game, triggerEvent);
    
    if (responses.length > 0) {
        console.log('Response triggers found:', responses);
        // TODO: Show response options to players
        return responses;
    }
    
    return [];
}

// Enhanced attack sequence
function enhancedAttackSequence(attackCard) {
    // Original attack logic
    const originalResult = performAttack(attackCard);
    
    // Check for response abilities
    checkResponseAbilities('attack deals damage');
    
    return originalResult;
}
"""
        
        return js_code
    
    def generate_enhanced_game_startup(self):
        """Generate enhanced game startup with ability system"""
        try:
            # Load existing game startup
            with open('game_startup.js', 'r', encoding='utf-8') as f:
                existing_content = f.read()
            
            # Generate ability system code
            ability_code = self.generate_ability_functions()
            
            # Insert ability system before the existing content
            enhanced_content = f"""// UVS Game with Ability System Integration
{ability_code}

// Original game startup content
{existing_content}
"""
            
            # Save enhanced version
            with open('game_startup_with_abilities.js', 'w', encoding='utf-8') as f:
                f.write(enhanced_content)
            
            print("✅ Generated enhanced game startup with ability system")
            print("📁 File: game_startup_with_abilities.js")
            
        except Exception as e:
            print(f"❌ Error generating enhanced game startup: {e}")

class AbilitySystem:
    def __init__(self):
        self.enhance_costs = ['Commit', 'Flip', 'Discard', 'Remove', 'Destroy', 'Clear']
        self.enhance_conditions = ['If this attack deals damage', 'If this attack is blocked', 'If you have']
        self.response_triggers = ['After this attack deals damage', 'After your attack resolves', 'At the start of']
    
    def parse_ability(self, ability_text):
        """Parse an ability text and categorize it"""
        if not ability_text or not isinstance(ability_text, str):
            return None
            
        ability_text = ability_text.strip()
        
        # Enhance abilities
        if ability_text.startswith('E:') or ability_text.startswith('Enhance:'):
            return self.parse_enhance_ability(ability_text)
        
        # Response abilities
        elif ability_text.startswith('R:') or ability_text.startswith('Response:'):
            return self.parse_response_ability(ability_text)
        
        # Other abilities
        else:
            return {'type': 'static', 'effect': ability_text}
    
    def parse_enhance_ability(self, ability_text):
        """Parse an enhance ability"""
        if ability_text.startswith('E:'):
            text = ability_text[2:].strip()
        elif ability_text.startswith('Enhance:'):
            text = ability_text[8:].strip()
        else:
            text = ability_text
            
        # Check for costs
        cost = None
        for cost_type in self.enhance_costs:
            if cost_type.lower() in text.lower():
                cost = cost_type
                break
        
        # Check for conditions
        condition = None
        for condition_type in self.enhance_conditions:
            if condition_type.lower() in text.lower():
                condition = condition_type
                break
        
        return {
            'type': 'enhance',
            'cost': cost,
            'condition': condition,
            'effect': text,
            'original_text': ability_text
        }
    
    def parse_response_ability(self, ability_text):
        """Parse a response ability"""
        if ability_text.startswith('R:'):
            text = ability_text[2:].strip()
        elif ability_text.startswith('Response:'):
            text = ability_text[9:].strip()
        else:
            text = ability_text
            
        # Check for triggers
        trigger = None
        for trigger_type in self.response_triggers:
            if trigger_type.lower() in text.lower():
                trigger = trigger_type
                break
        
        return {
            'type': 'response',
            'trigger': trigger,
            'effect': text,
            'original_text': ability_text
        }

def main():
    """Main function"""
    print("🎯 Game Ability Integration")
    print("=" * 50)
    
    integration = GameAbilityIntegration()
    integration.generate_enhanced_game_startup()
    
    print("\n🎉 Ability system integration complete!")
    print("📝 Next steps:")
    print("  1. Update index.html to include ability system")
    print("  2. Add enhance/response UI elements")
    print("  3. Test with sample cards")

if __name__ == "__main__":
    main()

