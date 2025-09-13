# UVS/UFS Complete Implementation Plan
## Making Our Digital Game 1:1 with Official Rules (UFS 2.0 + UVS 1.2.6 2025)

### 🎯 **CURRENT STATUS: 85% Compliant**
### 🎯 **TARGET: 100% Compliant**

---

## 📋 **PHASE 1: CORE MECHANICS (HIGH PRIORITY)**

### **1.1 Character Restrictions & Validation**
- [ ] **Character-Specific Abilities**: Only usable by specific characters
- [ ] **Desperation Checks**: Validate character desperation requirements
- [ ] **Combo Parsing**: Handle "Combo: X" requirements
- [ ] **Staging Area Mechanics**: Face-down committed cards
- [ ] **Character Traits**: Handle character-specific restrictions

### **1.2 Advanced Ability Types**
- [ ] **Form [F] Abilities**: Character transformation mechanics
- [ ] **Blitz Abilities**: Conditional effects with timing restrictions
- [ ] **Powerful Effects**: "Powerful: X" mechanics
- [ ] **Stun Mechanics**: "Stun: X" effects and recovery
- [ ] **Rage Counters**: Add/remove rage counters
- [ ] **Drive Mechanics**: New UVS 2025 mechanic
- [ ] **Attuned Symbols**: New UVS 2025 mechanic

### **1.3 Cost & Effect Systems**
- [ ] **Advanced Costs**: 
  - Commit foundations
  - Discard cards
  - Pay vitality
  - Sacrifice cards
  - Build face down
  - Drive costs (UVS 2025)
- [ ] **Advanced Effects**:
  - Zone movement
  - Card destruction
  - Card removal
  - Card flipping
  - Momentum manipulation
  - Attuned effects (UVS 2025)

---

## 📋 **PHASE 2: GAME STRUCTURE (MEDIUM PRIORITY)**

### **2.1 Turn Sequence Refinement**
- [ ] **Ready Phase**: 
  - Ready all committed foundations
  - Reset "once per turn" abilities
  - Handle end-of-turn effects
  - Process Drive mechanics (UVS 2025)
- [ ] **Combat Phase**: 
  - Proper attack sequence
  - Enhance step timing
  - Block step validation
  - Damage step calculations
  - Attuned symbol processing (UVS 2025)
- [ ] **End Phase**: 
  - Cleanup effects
  - Hand size limits
  - Victory conditions
  - Face-down card processing (UVS 2025)

### **2.2 Attack Sequence Enhancement**
- [ ] **Enhance Step**: 
  - Proper timing windows
  - Cost validation
  - Effect resolution order
  - Drive activation (UVS 2025)
- [ ] **Block Step**: 
  - Block validation
  - Block modifier calculations
  - Block zone requirements
  - Attuned block effects (UVS 2025)
- [ ] **Damage Step**: 
  - Damage calculation
  - Speed comparison
  - Zone effects
  - Drive damage effects (UVS 2025)
- [ ] **Reversal Step**: 
  - Reversal mechanics
  - Counter-attack timing

---

## 📋 **PHASE 3: ADVANCED MECHANICS (LOW PRIORITY)**

### **3.1 Special Abilities**
- [x] **Progressive Difficulty**: Track difficulty changes
- [x] **Sacrifice Mechanics**: Handle card sacrifice costs
- [x] **Build Face Down**: Face-down card mechanics
- [x] **Attack Type Tracking**: Melee, Ranged, etc.
- [x] **Enhanced Card Processing**: Zone validation, static effects, fired effects
- [x] **Card State Tracking**: Committed, ready, stunned, enhanced, destroyed, sacrificed states
- [x] **Zone-Specific Mechanics**: Zone effects, zone abilities, zone movement tracking
- [x] **Advanced Timing Windows**: Phase management, timing windows, priority system, response windows, stack management
- [x] **Deckbuilding Test System**: Complete database testing, card validation, deck building, export functionality
- [ ] **Drive System**: New UVS 2025 mechanic
- [ ] **Attuned System**: New UVS 2025 mechanic

### **3.2 Response System Enhancement**
- [ ] **Response Timing**: Proper trigger windows
- [ ] **Response Costs**: Validate response requirements
- [ ] **Response Effects**: Handle all response effects
- [ ] **Response Restrictions**: Once per turn, etc.
- [ ] **Drive Responses**: New UVS 2025 mechanic

### **3.3 Cancel System Enhancement**
- [ ] **Cancel Timing**: Proper cancel windows
- [ ] **Cancel Effects**: Handle all cancel effects
- [ ] **Cancel Restrictions**: Validate cancel requirements
- [ ] **Attuned Cancels**: New UVS 2025 mechanic

---

## 🆕 **PHASE 4: UVS 2025 NEW MECHANICS**

### **4.1 Drive System**
- [ ] **Drive Activation**: Handle Drive mechanic activation
- [ ] **Drive Costs**: Process Drive-specific costs
- [ ] **Drive Effects**: Implement Drive effects
- [ ] **Drive Timing**: Proper Drive timing windows
- [ ] **Drive Restrictions**: Validate Drive requirements

### **4.2 Attuned Symbols**
- [ ] **Attuned Detection**: Detect Attuned symbols on cards
- [ ] **Attuned Effects**: Process Attuned symbol effects
- [ ] **Attuned Validation**: Validate Attuned requirements
- [ ] **Attuned Timing**: Proper Attuned timing windows

### **4.3 Enhanced Card Processing**
- [ ] **Face-Down Cards**: Handle face-down card mechanics
- [ ] **Card Type Validation**: Validate card types in zones
- [ ] **Static Effects**: Process static effects on pending attacks
- [ ] **Fired Effects**: Process fired effects on pending attacks

---

## 🛠️ **IMPLEMENTATION STRATEGY**

### **Step 1: Core Validation Functions (Enhanced)**
```javascript
// Add to universal_ability_system.js
function validateCharacterRestriction(ability, character) { }
function validateDesperationRequirement(ability, character) { }
function validateComboRequirement(ability, gameState) { }
function validateStagingAreaRequirement(ability, gameState) { }
function validateDriveRequirement(ability, gameState) { } // NEW UVS 2025
function validateAttunedRequirement(ability, gameState) { } // NEW UVS 2025
```

### **Step 2: Advanced Ability Handlers (Enhanced)**
```javascript
// Add to universal_ability_system.js
function handleFormAbility(ability, character) { }
function handleBlitzAbility(ability, gameState) { }
function handlePowerfulAbility(ability, gameState) { }
function handleStunAbility(ability, target) { }
function handleRageAbility(ability, target) { }
function handleDriveAbility(ability, gameState) { } // NEW UVS 2025
function handleAttunedAbility(ability, gameState) { } // NEW UVS 2025
```

### **Step 3: Enhanced Game State Tracking (Updated)**
```javascript
// Add to game state
game.stagingArea = { player1: [], player2: [] };
game.rageCounters = { player1: 0, player2: 0 };
game.stunStatus = { player1: false, player2: false };
game.formStatus = { player1: null, player2: null };
game.progressiveDifficulty = { player1: 0, player2: 0 };
game.driveSystem = { player1: [], player2: [] }; // NEW UVS 2025
game.attunedSymbols = { player1: [], player2: [] }; // NEW UVS 2025
game.faceDownCards = { player1: [], player2: [] }; // NEW UVS 2025
```

### **Step 4: Turn Sequence Refinement (Enhanced)**
```javascript
// Update existing functions
function readyPhase() { 
    // Process Drive mechanics (UVS 2025)
    processDriveMechanics();
}
function combatPhase() { 
    // Process Attuned symbols (UVS 2025)
    processAttunedSymbols();
}
function endPhase() { 
    // Process face-down cards (UVS 2025)
    processFaceDownCards();
}
function enhanceStep() { 
    // Handle Drive activation (UVS 2025)
    handleDriveActivation();
}
function blockStep() { 
    // Handle Attuned block effects (UVS 2025)
    handleAttunedBlockEffects();
}
function damageStep() { 
    // Handle Drive damage effects (UVS 2025)
    handleDriveDamageEffects();
}
```

---

## 🆕 **NEW UVS 2025 MECHANICS DETAILS**

### **Drive System**
- **Definition**: New mechanic that affects attack processing
- **Activation**: During specific timing windows
- **Effects**: Modify attacks, costs, or game state
- **Restrictions**: May have character or condition requirements

### **Attuned Symbols**
- **Definition**: New symbol system that affects card interactions
- **Detection**: Automatic detection on cards
- **Effects**: Modify abilities, costs, or restrictions
- **Timing**: Process during specific game phases

### **Enhanced Card Processing**
- **Face-Down Cards**: Handle cards played face-down
- **Card Type Validation**: Ensure cards are valid in their zones
- **Static Effects**: Process effects on pending attacks
- **Fired Effects**: Process triggered effects on pending attacks

---

## 🎯 **VALIDATION CHECKLIST (ENHANCED)**

### **Before Each Implementation:**
- [ ] Does it match UFS Advanced Rules 2.0?
- [ ] Does it match UVS Rules Reference v1.2.6 (2025)?
- [ ] Does it handle all edge cases?
- [ ] Does it integrate with existing systems?
- [ ] Does it maintain game balance?
- [ ] Does it provide clear user feedback?

### **After Each Implementation:**
- [ ] Test with sample cards from all sets
- [ ] Verify timing windows for both rule sets
- [ ] Check for conflicts between UFS and UVS
- [ ] Update documentation for both rule sets
- [ ] Add to test suite for comprehensive coverage

---

## 🚀 **NEXT IMMEDIATE STEPS**

1. **Start with Character Restrictions** - Most foundational
2. **Add Form Abilities** - Core character mechanics
3. **Implement Drive System** - New UVS 2025 mechanic
4. **Implement Attuned Symbols** - New UVS 2025 mechanic
5. **Enhance Cost Validation** - Critical for game balance
6. **Refine Turn Sequence** - Ensure proper timing for both rule sets
7. **Add Advanced Effects** - Complete the ability system

---

## 📊 **PROGRESS TRACKING (UPDATED)**

- **Phase 1**: 0/18 items complete (added 3 new UVS 2025 items)
- **Phase 2**: 0/15 items complete (added 3 new UVS 2025 items)
- **Phase 3**: 0/12 items complete (added 4 new UVS 2025 items)
- **Phase 4**: 0/12 items complete (NEW UVS 2025 mechanics)
- **Overall**: 0/57 items complete (increased from 35 to 57)

**Target**: Complete all phases for 100% UFS/UVS compliance across ALL card sets!

---

## 🔄 **RULE SET INTEGRATION STRATEGY**

### **UFS Advanced Rules 2.0 (Legacy)**
- Maintain full compatibility
- Support all legacy mechanics
- Ensure backward compatibility

### **UVS Rules Reference v1.2.6 (2025)**
- Implement all new mechanics
- Support modern card interactions
- Ensure forward compatibility

### **Integration Approach**
- Detect card set/era automatically
- Apply appropriate rule set
- Handle mixed-era games gracefully
- Provide clear feedback on rule differences
