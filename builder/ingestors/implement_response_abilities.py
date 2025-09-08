#!/usr/bin/env python3
"""
Implement Response Abilities
Adds support for response abilities to the game
Response abilities happen BEFORE the enhance step in UVS and are triggered by specific events
"""

import json

def analyze_response_abilities():
    """Analyze all response abilities in our sample decks"""
    with open('sample_deck_ability_report.json', 'r', encoding='utf-8') as f:
        report = json.load(f)
    
    response_abilities = report['ability_types']['response']
    
    print("⚡ ANALYZING RESPONSE ABILITIES")
    print("=" * 50)
    print(f"Found {len(response_abilities)} response abilities to implement:")
    
    for i, ability in enumerate(response_abilities, 1):
        print(f"\n{i}. {ability['card']}")
        print(f"   Response: {ability['ability']}")
    
    return response_abilities

def categorize_response_triggers(response_abilities):
    """Categorize response abilities by their trigger conditions"""
    categories = {
        'after_attack_deals_damage': [],
        'after_attack_resolves': [],
        'after_attack_gets_blocked': [],
        'after_attack_gets_speed_bonus': [],
        'after_attack_gets_damage_bonus': [],
        'after_foundation_committed': [],
        'after_card_discarded': [],
        'after_card_drawn': [],
        'after_momentum_added': [],
        'at_start_of_turn': [],
        'at_end_of_turn': [],
        'when_attacked': [],
        'when_blocked': [],
        'other': []
    }
    
    for ability in response_abilities:
        text = ability['ability'].lower()
        
        # After attack deals damage
        if any(pattern in text for pattern in ['after.*attack.*deals.*damage', 'after.*damage.*dealt']):
            categories['after_attack_deals_damage'].append(ability)
        
        # After attack resolves
        elif any(pattern in text for pattern in ['after.*attack.*resolves', 'after.*attack.*resolved']):
            categories['after_attack_resolves'].append(ability)
        
        # After attack gets blocked
        elif any(pattern in text for pattern in ['after.*attack.*blocked', 'after.*blocked']):
            categories['after_attack_gets_blocked'].append(ability)
        
        # After attack gets speed bonus
        elif any(pattern in text for pattern in ['after.*speed.*bonus', 'after.*gets.*speed']):
            categories['after_attack_gets_speed_bonus'].append(ability)
        
        # After attack gets damage bonus
        elif any(pattern in text for pattern in ['after.*damage.*bonus', 'after.*gets.*damage']):
            categories['after_attack_gets_damage_bonus'].append(ability)
        
        # After foundation committed
        elif any(pattern in text for pattern in ['after.*foundation.*committed', 'after.*committed']):
            categories['after_foundation_committed'].append(ability)
        
        # After card discarded
        elif any(pattern in text for pattern in ['after.*card.*discarded', 'after.*discarded']):
            categories['after_card_discarded'].append(ability)
        
        # After card drawn
        elif any(pattern in text for pattern in ['after.*card.*drawn', 'after.*drawn']):
            categories['after_card_drawn'].append(ability)
        
        # After momentum added
        elif any(pattern in text for pattern in ['after.*momentum.*added', 'after.*momentum']):
            categories['after_momentum_added'].append(ability)
        
        # At start of turn
        elif any(pattern in text for pattern in ['at.*start.*turn', 'start.*turn']):
            categories['at_start_of_turn'].append(ability)
        
        # At end of turn
        elif any(pattern in text for pattern in ['at.*end.*turn', 'end.*turn']):
            categories['at_end_of_turn'].append(ability)
        
        # When attacked
        elif any(pattern in text for pattern in ['when.*attacked', 'when.*attack']):
            categories['when_attacked'].append(ability)
        
        # When blocked
        elif any(pattern in text for pattern in ['when.*blocked', 'when.*block']):
            categories['when_blocked'].append(ability)
        
        else:
            categories['other'].append(ability)
    
    return categories

def generate_response_implementation():
    """Generate the JavaScript code to implement response abilities"""
    
    response_abilities = analyze_response_abilities()
    categories = categorize_response_triggers(response_abilities)
    
    print(f"\n\n📊 RESPONSE TRIGGER CATEGORIES:")
    for category, abilities in categories.items():
        if abilities:
            print(f"  {category.replace('_', ' ').title()}: {len(abilities)} abilities")
    
    # Generate JavaScript implementation
    js_code = """
// RESPONSE ABILITY IMPLEMENTATION
// Response abilities happen BEFORE the enhance step in UVS and are triggered by specific events

// Global response tracking
game.responseTriggers = {
    afterAttackDealsDamage: [],
    afterAttackResolves: [],
    afterAttackGetsBlocked: [],
    afterAttackGetsSpeedBonus: [],
    afterAttackGetsDamageBonus: [],
    afterFoundationCommitted: [],
    afterCardDiscarded: [],
    afterCardDrawn: [],
    afterMomentumAdded: [],
    atStartOfTurn: [],
    atEndOfTurn: [],
    whenAttacked: [],
    whenBlocked: []
};

// Register response abilities when game starts
function registerResponseAbilities() {
    // Clear existing triggers
    Object.keys(game.responseTriggers).forEach(key => {
        game.responseTriggers[key] = [];
    });
    
    // Register all response abilities from both players
    for (let playerIndex = 0; playerIndex < 2; playerIndex++) {
        const player = game.players[playerIndex];
        
        // Check character responses
        if (player.character && player.character[0] && player.character[0].responses) {
            player.character[0].responses.forEach(response => {
                registerResponseAbility(response, player.character[0].name, playerIndex);
            });
        }
        
        // Check foundation responses
        player.foundations.forEach(foundation => {
            if (foundation.responses) {
                foundation.responses.forEach(response => {
                    registerResponseAbility(response, foundation.name, playerIndex);
                });
            }
        });
        
        // Check hand responses
        player.hand.forEach(card => {
            if (card.responses) {
                card.responses.forEach(response => {
                    registerResponseAbility(response, card.name, playerIndex);
                });
            }
        });
        
        // Check card pool responses
        player.cardPool.forEach(card => {
            if (card.responses) {
                card.responses.forEach(response => {
                    registerResponseAbility(response, card.name, playerIndex);
                });
            }
        });
    }
}

// Register a single response ability
function registerResponseAbility(responseText, cardName, playerIndex) {
    const text = responseText.toLowerCase();
    
    // Categorize the response trigger
    if (text.includes('after') && text.includes('attack') && text.includes('deals') && text.includes('damage')) {
        game.responseTriggers.afterAttackDealsDamage.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('attack') && text.includes('resolves')) {
        game.responseTriggers.afterAttackResolves.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('attack') && text.includes('blocked')) {
        game.responseTriggers.afterAttackGetsBlocked.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('speed') && text.includes('bonus')) {
        game.responseTriggers.afterAttackGetsSpeedBonus.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('damage') && text.includes('bonus')) {
        game.responseTriggers.afterAttackGetsDamageBonus.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('foundation') && text.includes('committed')) {
        game.responseTriggers.afterFoundationCommitted.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('card') && text.includes('discarded')) {
        game.responseTriggers.afterCardDiscarded.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('card') && text.includes('drawn')) {
        game.responseTriggers.afterCardDrawn.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('after') && text.includes('momentum') && text.includes('added')) {
        game.responseTriggers.afterMomentumAdded.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('at') && text.includes('start') && text.includes('turn')) {
        game.responseTriggers.atStartOfTurn.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('at') && text.includes('end') && text.includes('turn')) {
        game.responseTriggers.atEndOfTurn.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('when') && text.includes('attacked')) {
        game.responseTriggers.whenAttacked.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else if (text.includes('when') && text.includes('blocked')) {
        game.responseTriggers.whenBlocked.push({
            text: responseText,
            cardName: cardName,
            playerIndex: playerIndex
        });
    }
    else {
        // Generic response - could be triggered by various events
        console.log(`Uncategorized response: ${responseText} from ${cardName}`);
    }
}

// Trigger response abilities based on game events
function triggerResponseAbilities(triggerType, eventData = {}) {
    const responses = game.responseTriggers[triggerType] || [];
    
    if (responses.length === 0) {
        return; // No responses to trigger
    }
    
    console.log(`Triggering ${responses.length} response abilities for: ${triggerType}`);
    
    // Show response opportunities to players
    responses.forEach(response => {
        const player = game.players[response.playerIndex];
        const responseText = response.text;
        const cardName = response.cardName;
        
        // Parse and execute the response effect
        executeResponseEffect(responseText, cardName, response.playerIndex, eventData);
    });
}

// Execute a response effect
function executeResponseEffect(responseText, cardName, playerIndex, eventData) {
    const text = responseText.toLowerCase();
    const player = game.players[playerIndex];
    
    // Draw effects
    if (text.includes('draw') && text.includes('card')) {
        let drawAmount = 1; // Default
        if (text.includes('draw 2')) drawAmount = 2;
        else if (text.includes('draw 3')) drawAmount = 3;
        
        for (let i = 0; i < drawAmount; i++) {
            if (player.deck.length > 0) {
                const drawnCard = player.deck.pop();
                player.hand.push(drawnCard);
            } else {
                alert('No cards in deck to draw!');
                break;
            }
        }
        alert(`Response: ${cardName} triggered!\nDrew ${drawAmount} card(s)!`);
        return true;
    }
    
    // Damage modifiers
    else if (text.includes('+1 damage') || text.includes('+2 damage') || text.includes('+3 damage')) {
        let damageBonus = 0;
        if (text.includes('+1 damage')) damageBonus = 1;
        else if (text.includes('+2 damage')) damageBonus = 2;
        else if (text.includes('+3 damage')) damageBonus = 3;
        
        if (game.attackSequence && game.attackSequence.active) {
            game.attackSequence.damageModifier += damageBonus;
            alert(`Response: ${cardName} triggered!\nAttack gets +${damageBonus} damage!`);
        }
        return true;
    }
    
    // Speed modifiers
    else if (text.includes('+1 speed') || text.includes('+2 speed') || text.includes('+3 speed')) {
        let speedBonus = 0;
        if (text.includes('+1 speed')) speedBonus = 1;
        else if (text.includes('+2 speed')) speedBonus = 2;
        else if (text.includes('+3 speed')) speedBonus = 3;
        
        if (game.attackSequence && game.attackSequence.active) {
            game.attackSequence.speedModifier += speedBonus;
            alert(`Response: ${cardName} triggered!\nAttack gets +${speedBonus} speed!`);
        }
        return true;
    }
    
    // Add to momentum
    else if (text.includes('add') && text.includes('momentum')) {
        if (player.deck.length > 0) {
            const topCard = player.deck.pop();
            player.momentum.push(topCard);
            alert(`Response: ${cardName} triggered!\nAdded ${topCard.name} to momentum!`);
        } else {
            alert('No cards in deck to add to momentum!');
        }
        return true;
    }
    
    // Generic response effect
    else {
        alert(`Response: ${cardName} triggered!\nEffect: ${responseText}`);
        return true;
    }
    
    return false;
}

// Hook response triggers into game events
function hookResponseTriggers() {
    // Hook into attack damage step
    const originalStartDamageStep = startDamageStep;
    startDamageStep = function() {
        originalStartDamageStep();
        
        // Trigger responses after damage is dealt
        if (game.attackSequence && game.attackSequence.damageDealt > 0) {
            triggerResponseAbilities('afterAttackDealsDamage', {
                damage: game.attackSequence.damageDealt,
                attackingPlayer: game.attackSequence.attackingPlayer
            });
        }
    };
    
    // Hook into foundation commits
    const originalCommitFoundation = commitFoundation;
    commitFoundation = function(foundationIndex) {
        originalCommitFoundation(foundationIndex);
        
        // Trigger responses after foundation is committed
        triggerResponseAbilities('afterFoundationCommitted', {
            foundationIndex: foundationIndex,
            playerIndex: game.activePlayer
        });
    };
    
    // Hook into card draws
    const originalDrawCard = function(playerIndex) {
        if (game.players[playerIndex].deck.length > 0) {
            const drawnCard = game.players[playerIndex].deck.pop();
            game.players[playerIndex].hand.push(drawnCard);
            
            // Trigger responses after card is drawn
            triggerResponseAbilities('afterCardDrawn', {
                playerIndex: playerIndex,
                cardName: drawnCard.name
            });
            
            return drawnCard;
        }
        return null;
    };
    
    // Hook into card discards
    const originalDiscardCard = function(playerIndex, cardIndex) {
        if (game.players[playerIndex].hand.length > cardIndex) {
            const discardedCard = game.players[playerIndex].hand.splice(cardIndex, 1)[0];
            game.players[playerIndex].discard.push(discardedCard);
            
            // Trigger responses after card is discarded
            triggerResponseAbilities('afterCardDiscarded', {
                playerIndex: playerIndex,
                cardName: discardedCard.name
            });
            
            return discardedCard;
        }
        return null;
    };
}
"""
    
    print(f"\n💻 GENERATED JAVASCRIPT CODE:")
    print(js_code)
    
    # Save to file
    with open('response_abilities_implementation.js', 'w', encoding='utf-8') as f:
        f.write(js_code)
    
    print(f"\n💾 Implementation saved to 'response_abilities_implementation.js'")
    
    return js_code

if __name__ == "__main__":
    generate_response_implementation()
