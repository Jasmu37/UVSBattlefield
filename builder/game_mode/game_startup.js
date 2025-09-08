// UVS Game Startup Data
// Auto-loaded when game starts

// COMMENTED OUT TO PREVENT DUPLICATE DECLARATION
// const GAME_DATA = {
//   "character": {
//     "id": 9031,
//     "image": "https://universus.cards/cards/libra/082.jpg",
//     "name": "\u00b7Talim\u00b7",
//     "type": "Character",
//     "rarity": "Uncommon",
//     "set": "SoulCalibur 6: Libra of Souls",
//     "number": 82,
//     "keywords": [],
//     "abilities": [
//       "E Destroy 1 foundation: Your next check to play an attack gets +1. Playable while committed.",
//       "R: After a multiple copy of your attack resolves, add it to your hand. Add 1 card from your hand to your cardpool face down."
//     ],
//     "symbols": [
//       "air",
//       "chaos",
//       "water"
//     ],
//     "difficulty": 6,
//     "control": 6,
//     "attuned": [],
//     "block": {
//       "modifier": 0,
//       "zone": "mid"
//     },
//     "handSize": 6,
//     "vitality": 27
//   },
//   "deck": {
//     "foundations": [
//       {
//         "id": 10464,
//         "image": "https://universus.cards/cards/yyhdt/052.jpg",
//         "name": "Masho Concealment",
//         "type": "Foundation",
//         "rarity": "Rare",
//         "set": "Yu Yu Hakusho: Dark Tournament",
//         "number": 52,
//         "keywords": [
//           "Ally",
//           "Unique"
//         ],
//         "abilities": [
//           "Response Commit: After your rival plays an enhance ability on a foundation, cancel it.",
//           "Team Masho Enhance: This attack gets -1 speed or +1 damage."
//         ],
//         "symbols": [
//           "air",
//           "life",
//           "void",
//           "water"
//         ],
//         "difficulty": 2,
//         "control": 5,
//         "attuned": [],
//         "block": {
//           "modifier": 3,
//           "zone": "mid"
//         }
//       }
//     ]
//   }
// };

// Game startup functions
function getCharacter() {
    if (typeof GAME_DATA !== 'undefined') {
        return GAME_DATA.character;
    }
    return null;
}

function getDeck() {
    if (typeof GAME_DATA !== 'undefined') {
        return GAME_DATA.deck;
    }
    return null;
}

function getAllCards() {
    if (typeof GAME_DATA !== 'undefined') {
        return GAME_DATA.all_cards;
    }
    return [];
}

function getCardsByType(type) {
    if (typeof GAME_DATA !== 'undefined') {
        return GAME_DATA.deck[type.toLowerCase() + 's'] || [];
    }
    return [];
}

function getCharacterStats() {
    if (typeof GAME_DATA !== 'undefined') {
        const char = GAME_DATA.character;
        return {
            name: char.name,
            handSize: char.handSize,
            health: char.vitality,
            symbols: char.symbols,
            abilities: char.abilities,
            difficulty: char.difficulty,
            control: char.control,
            blockModifier: char.block?.modifier,
            blockZone: char.block?.zone
        };
    }
    return null;
}

// Auto-start game - only if GAME_DATA exists
if (typeof GAME_DATA !== 'undefined') {
    console.log('🎮 UVS Game starting with:', GAME_DATA.character.name);
}
