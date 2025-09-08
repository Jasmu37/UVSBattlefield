# 🎴 AI-Powered Card Database Generation System

This system implements the hybrid AI approach recommended by Gemini for efficiently processing 10,000+ card images into structured game data.

## 🚀 Quick Start

### 1. Setup
```bash
# Install dependencies and setup
python setup_ai_processor.py

# Set your Google API key
export GOOGLE_API_KEY="your_key_here"  # Linux/Mac
set GOOGLE_API_KEY=your_key_here       # Windows
```

### 2. Test the System
```bash
# Quick test with 5 cards
python process_all_cards.py --quick-test 5
```

### 3. Process All Cards
```bash
# Full pipeline with monitoring
python process_all_cards.py --batch-size 50 --validate-every 5
```

## 📁 File Overview

| File | Purpose |
|------|---------|
| `hybrid_ai_card_processor.py` | Core AI processing engine |
| `validate_ai_output.py` | Quality validation and analysis |
| `process_all_cards.py` | Complete pipeline orchestrator |
| `setup_ai_processor.py` | Installation and setup |
| `requirements_ai.txt` | Python dependencies |
| `AI_CARD_PROCESSOR_GUIDE.md` | Detailed usage guide |

## 🎯 What This System Does

1. **Processes Images**: Takes card images and extracts structured data using Gemini AI
2. **Validates Output**: Ensures data quality and schema compliance
3. **Handles Scale**: Processes thousands of cards in manageable batches
4. **Tracks Progress**: Resume processing from any point
5. **Monitors Quality**: Real-time success rate monitoring
6. **Consolidates Data**: Merges all processed data into final database

## 📊 Expected Output

Each card becomes structured JSON:
```json
{
  "id": "card_name_safe_id",
  "name": "Card Name",
  "type": "Character|Attack|Asset|Foundation",
  "rarity": "Common|Uncommon|Rare|Ultra Rare",
  "cost": 3,
  "attack": 5,
  "health": 7,
  "hand_size": 6,
  "keywords": ["Multiple", "Weapon"],
  "text": "Full card text...",
  "abilities": [{"type": "response", "effect": "draw_card"}],
  "set_info": {"code": "tmnt01", "number": "1"}
}
```

## 💰 Cost & Time Estimates

- **Cost**: ~$0.003 per card (10,000 cards ≈ $30)
- **Time**: ~30-60 cards per minute
- **Success Rate**: 85-95% for standard cards

## 🔧 Common Commands

```bash
# Process specific batch
python hybrid_ai_card_processor.py --batch-size 20 --start-from 100

# Validate existing results
python validate_ai_output.py --save-report

# Resume processing from card 500
python process_all_cards.py --start-from 500 --batch-size 25

# Process only 10 batches for testing
python process_all_cards.py --max-batches 10
```

## 🎮 Integration

The final `consolidated_cards.json` can be directly used in your game:

```javascript
// Load processed database
fetch('processed_cards/consolidated_cards.json')
  .then(response => response.json())
  .then(data => {
    console.log(`Loaded ${data.metadata.total_cards} cards`);
    // Use data.cards in your game
  });
```

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| `API key required` | Set `GOOGLE_API_KEY` environment variable |
| `Import error` | Run `python setup_ai_processor.py` |
| Low success rate | Check image quality, review failed cards |
| Rate limiting | Reduce batch size, system handles automatically |

## 📈 Success Tips

1. **Start Small**: Test with 5-10 cards first
2. **Monitor Progress**: Watch success rates and adjust
3. **Use Validation**: Run validation checks regularly
4. **Resume Capability**: Don't worry about interruptions
5. **Quality Over Speed**: Better to process correctly than quickly

This system transforms the tedious task of manual card data entry into an efficient, automated process while maintaining high data quality! 🎉





