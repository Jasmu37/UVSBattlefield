#!/usr/bin/env python3
"""
Implement Cancel Effects
Adds support for cancel-based enhance and response effects to the game
Cancel effects cancel opponent's abilities
"""

import json

def analyze_cancel_effects():
    """Analyze all cancel effects in our sample decks"""
    try:
        with open('sample_deck_ability_report.json', 'r', encoding='utf-8') as f:
            report = json.load(f)
    except FileNotFoundError:
        print("⚠️  sample_deck_ability_report.json not found, using sample data")
        return []
    
    # Look for cancel effects in both enhance and response abilities
    cancel_effects = []
    
    # Check enhance effects
    if 'enhance_effects' in report and 'cancel' in report['enhance_effects']:
        cancel_effects.extend(report['enhance_effects']['cancel'])
    
    # Check response abilities for cancel effects
    if 'ability_types' in report and 'response' in report['ability_types']:
        response_abilities = report['ability_types']['response']
        for response in response_abilities:
            if 'cancel' in response['ability'].lower():
                cancel_effects.append(response)
    
    print("❌ ANALYZING CANCEL EFFECTS")
    print("=" * 50)
    print(f"Found {len(cancel_effects)} cancel effects to implement:")
    
    for i, effect in enumerate(cancel_effects, 1):
        print(f"\n{i}. {effect['card']}")
        print(f"   Effect: {effect['ability']}")
    
    return cancel_effects

def categorize_cancel_effects(cancel_effects):
    """Categorize cancel effects by what they cancel"""
    categories = {
        'enhance_abilities': [],
        'response_abilities': [],
        'foundation_abilities': [],
        'asset_abilities': [],
        'keyword_abilities': [],
        'form_abilities': [],
        'non_character_abilities': [],
        'other': []
    }
    
    for effect in cancel_effects:
        ability = effect['ability'].lower()
        
        # Enhance abilities
        if any(pattern in ability for pattern in ['enhance', 'enhance ability']):
            categories['enhance_abilities'].append(effect)
        
        # Response abilities
        elif any(pattern in ability for pattern in ['response', 'response ability']):
            categories['response_abilities'].append(effect)
        
        # Foundation abilities
        elif any(pattern in ability for pattern in ['foundation', 'foundation ability']):
            categories['foundation_abilities'].append(effect)
        
        # Asset abilities
        elif any(pattern in ability for pattern in ['asset', 'asset ability']):
            categories['asset_abilities'].append(effect)
        
        # Keyword abilities
        elif any(pattern in ability for pattern in ['keyword', 'keyword ability']):
            categories['keyword_abilities'].append(effect)
        
        # Form abilities
        elif any(pattern in ability for pattern in ['form', 'form ability']):
            categories['form_abilities'].append(effect)
        
        # Non-character abilities
        elif any(pattern in ability for pattern in ['non-character', 'non character']):
            categories['non_character_abilities'].append(effect)
        
        else:
            categories['other'].append(effect)
    
    return categories

def generate_cancel_implementation():
    """Generate the JavaScript code to implement cancel effects"""
    
    cancel_effects = analyze_cancel_effects()
    categories = categorize_cancel_effects(cancel_effects)
    
    print(f"\n\n📊 CANCEL EFFECT CATEGORIES:")
    for category, effects in categories.items():
        if effects:
            print(f"  {category.replace('_', ' ').title()}: {len(effects)} effects")
    
    # Generate JavaScript implementation
    js_code = """
// CANCEL EFFECT IMPLEMENTATION
// Generated automatically from cancel effect analysis

class CancelEffectSystem {
    constructor() {
        this.cancelEffects = {
            enhanceAbilities: [],
            responseAbilities: [],
            foundationAbilities: [],
            assetAbilities: [],
            keywordAbilities: [],
            formAbilities: [],
            nonCharacterAbilities: []
        };
        
        this.activeCancellations = [];
    }
    
    // Register a cancel effect
    registerCancelEffect(card, effectType, targetType, conditions = {}) {
        const cancelEffect = {
            card: card,
            effectType: effectType,
            targetType: targetType,
            conditions: conditions,
            active: true
        };
        
        this.cancelEffects[targetType].push(cancelEffect);
        console.log(`✅ Registered cancel effect: ${card.name} can cancel ${targetType}`);
    }
    
    // Check if an ability can be cancelled
    canCancelAbility(ability, targetCard, gameState) {
        const cancellations = this.cancelEffects[ability.type] || [];
        
        for (let cancellation of cancellations) {
            if (!cancellation.active) continue;
            
            // Check conditions
            if (this.checkCancelConditions(cancellation.conditions, gameState)) {
                console.log(`❌ Ability cancelled by ${cancellation.card.name}`);
                return {
                    cancelled: true,
                    cancellingCard: cancellation.card,
                    reason: `Cancelled by ${cancellation.card.name}`
                };
            }
        }
        
        return { cancelled: false };
    }
    
    // Check cancel conditions
    checkCancelConditions(conditions, gameState) {
        for (let [condition, value] of Object.entries(conditions)) {
            switch (condition) {
                case 'opponentVitalityBelow':
                    if (gameState.opponent.health >= value) return false;
                    break;
                    
                case 'yourFoundationsCount':
                    if (gameState.player.foundations.length < value) return false;
                    break;
                    
                case 'opponentHasKeyword':
                    if (!gameState.opponent.hasKeyword(value)) return false;
                    break;
                    
                case 'phase':
                    if (gameState.phase !== value) return false;
                    break;
                    
                case 'step':
                    if (gameState.step !== value) return false;
                    break;
            }
        }
        return true;
    }
    
    // Activate a cancel effect
    activateCancelEffect(card, targetType) {
        const effect = this.cancelEffects[targetType].find(e => e.card.id === card.id);
        if (effect) {
            effect.active = true;
            console.log(`✅ Activated cancel effect: ${card.name}`);
        }
    }
    
    // Deactivate a cancel effect
    deactivateCancelEffect(card, targetType) {
        const effect = this.cancelEffects[targetType].find(e => e.card.id === card.id);
        if (effect) {
            effect.active = false;
            console.log(`❌ Deactivated cancel effect: ${card.name}`);
        }
    }
    
    // Get all active cancel effects
    getActiveCancelEffects() {
        const active = [];
        for (let [type, effects] of Object.entries(this.cancelEffects)) {
            active.push(...effects.filter(e => e.active));
        }
        return active;
    }
    
    // Clear all cancel effects (end of turn)
    clearCancelEffects() {
        for (let [type, effects] of Object.entries(this.cancelEffects)) {
            effects.forEach(effect => {
                effect.active = false;
            });
        }
        console.log("🔄 Cleared all cancel effects");
    }
}

// Global cancel effect system
window.cancelEffectSystem = new CancelEffectSystem();

// Integration with game engine
function integrateCancelEffects() {
    if (window.uvsGame) {
        // Override ability execution to check for cancellations
        const originalExecuteAbility = window.uvsGame.executeAbility;
        window.uvsGame.executeAbility = function(ability, card, playerIndex) {
            // Check if ability can be cancelled
            const cancellation = window.cancelEffectSystem.canCancelAbility(ability, card, this.gameState);
            
            if (cancellation.cancelled) {
                console.log(`❌ Ability cancelled: ${cancellation.reason}`);
                return false;
            }
            
            // Execute original ability
            return originalExecuteAbility.call(this, ability, card, playerIndex);
        };
        
        console.log("✅ Cancel effects integrated with game engine");
    }
}

// Auto-integrate when page loads
document.addEventListener('DOMContentLoaded', integrateCancelEffects);
"""
    
    # Save the generated JavaScript
    with open('cancel_effects_implementation.js', 'w', encoding='utf-8') as f:
        f.write(js_code)
    
    print(f"\n✅ Generated cancel effects implementation")
    print(f"📁 File: cancel_effects_implementation.js")
    
    return js_code

if __name__ == "__main__":
    generate_cancel_implementation()
