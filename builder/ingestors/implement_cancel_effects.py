#!/usr/bin/env python3
"""
Implement Cancel Effects
Adds support for cancel-based enhance and response effects to the game
Cancel effects cancel opponent's abilities
"""

import json

def analyze_cancel_effects():
    """Analyze all cancel effects in our sample decks"""
    with open('sample_deck_ability_report.json', 'r', encoding='utf-8') as f:
        report = json.load(f)
    
    # Look for cancel effects in both enhance and response abilities
    cancel_effects = []
    
    # Check enhance effects
    if 'cancel' in report['enhance_effects']:
        cancel_effects.extend(report['enhance_effects']['cancel'])
    
    # Check response abilities for cancel effects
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
// Cancel effects cancel opponent's abilities
function handleCancelEffect(abilityText, cardName, playerIndex) {
    const text = abilityText.toLowerCase();
    const player = game.players[playerIndex];
    
    // Global cancel tracking
    if (!game.cancelEffects) {
        game.cancelEffects = {
            cancelledAbilities: [],
            cancelActive: false
        };
    }
    
    // Set cancel mode active
    game.cancelEffects.cancelActive = true;
    
    // Determine what type of ability to cancel
    if (text.includes('enhance') || text.includes('enhance ability')) {
        // Cancel enhance abilities
        game.cancelEffects.cancelledAbilities.push('enhance');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's enhance abilities!`);
    }
    else if (text.includes('response') || text.includes('response ability')) {
        // Cancel response abilities
        game.cancelEffects.cancelledAbilities.push('response');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's response abilities!`);
    }
    else if (text.includes('foundation') || text.includes('foundation ability')) {
        // Cancel foundation abilities
        game.cancelEffects.cancelledAbilities.push('foundation');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's foundation abilities!`);
    }
    else if (text.includes('asset') || text.includes('asset ability')) {
        // Cancel asset abilities
        game.cancelEffects.cancelledAbilities.push('asset');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's asset abilities!`);
    }
    else if (text.includes('keyword') || text.includes('keyword ability')) {
        // Cancel keyword abilities
        game.cancelEffects.cancelledAbilities.push('keyword');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's keyword abilities!`);
    }
    else if (text.includes('form') || text.includes('form ability')) {
        // Cancel form abilities
        game.cancelEffects.cancelledAbilities.push('form');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's form abilities!`);
    }
    else if (text.includes('non-character') || text.includes('non character')) {
        // Cancel non-character abilities
        game.cancelEffects.cancelledAbilities.push('non-character');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's non-character abilities!`);
    }
    else {
        // Generic cancel effect
        game.cancelEffects.cancelledAbilities.push('generic');
        alert(`Player ${playerIndex + 1} uses ${cardName}!\nCancels opponent's abilities!`);
    }
    
    return true;
}

// Check if an ability should be cancelled
function shouldCancelAbility(abilityType, cardType = null) {
    if (!game.cancelEffects || !game.cancelEffects.cancelActive) {
        return false;
    }
    
    const cancelledAbilities = game.cancelEffects.cancelledAbilities;
    
    // Check specific ability types
    if (cancelledAbilities.includes(abilityType)) {
        return true;
    }
    
    // Check non-character abilities
    if (cancelledAbilities.includes('non-character') && cardType !== 'character') {
        return true;
    }
    
    // Check generic cancel
    if (cancelledAbilities.includes('generic')) {
        return true;
    }
    
    return false;
}

// Reset cancel effects at appropriate times
function resetCancelEffects() {
    if (game.cancelEffects) {
        game.cancelEffects.cancelledAbilities = [];
        game.cancelEffects.cancelActive = false;
    }
}

// Hook cancel checking into ability execution
function executeAbilityWithCancelCheck(abilityType, cardType, abilityFunction, ...args) {
    if (shouldCancelAbility(abilityType, cardType)) {
        console.log(`Ability cancelled: ${abilityType} from ${cardType}`);
        return false; // Ability is cancelled
    } else {
        return abilityFunction(...args); // Execute ability normally
    }
}
"""
    
    print(f"\n💻 GENERATED JAVASCRIPT CODE:")
    print(js_code)
    
    # Save to file
    with open('cancel_effects_implementation.js', 'w', encoding='utf-8') as f:
        f.write(js_code)
    
    print(f"\n💾 Implementation saved to 'cancel_effects_implementation.js'")
    
    return js_code

if __name__ == "__main__":
    generate_cancel_implementation()
